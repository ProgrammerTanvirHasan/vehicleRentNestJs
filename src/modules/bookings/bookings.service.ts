import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { Vehicle, AvailabilityStatus } from '../../entities/vehicle.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto, BookingAction } from './dto/update-booking.dto';
import { UserRole } from '../../entities/user.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
  ) {}

  async create(createBookingDto: CreateBookingDto, customerId: number) {
    const { vehicle_id, rent_start_date, rent_end_date } = createBookingDto;

    const startDate = new Date(rent_start_date);
    const endDate = new Date(rent_end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      throw new BadRequestException('Rent start date cannot be in the past');
    }

    if (endDate <= startDate) {
      throw new BadRequestException('Rent end date must be after start date');
    }

    const vehicle = await this.vehicleRepository.findOne({
      where: { id: vehicle_id },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (vehicle.availability_status === AvailabilityStatus.BOOKED) {
      throw new BadRequestException('Vehicle is not available');
    }

    // Check for overlapping bookings
    const overlappingBookings = await this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.vehicle_id = :vehicleId', { vehicleId: vehicle_id })
      .andWhere('booking.status = :status', { status: BookingStatus.ACTIVE })
      .andWhere(
        '(booking.rent_start_date <= :endDate AND booking.rent_end_date >= :startDate)',
        { startDate: rent_start_date, endDate: rent_end_date },
      )
      .getMany();

    if (overlappingBookings.length > 0) {
      throw new BadRequestException(
        'Vehicle is already booked for the selected dates',
      );
    }

    // Calculate total price
    const dailyRate = parseFloat(vehicle.daily_rent_price.toString());
    const daysDiff = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    const totalPrice = dailyRate * daysDiff;

    // Create booking
    const booking = this.bookingRepository.create({
      customer_id: customerId,
      vehicle_id,
      rent_start_date: startDate,
      rent_end_date: endDate,
      total_price: totalPrice,
      status: BookingStatus.ACTIVE,
    });

    const savedBooking = await this.bookingRepository.save(booking);

    // Update vehicle status
    vehicle.availability_status = AvailabilityStatus.BOOKED;
    await this.vehicleRepository.save(vehicle);

    return savedBooking;
  }

  async findAll(userId?: number, role?: UserRole) {
    // Auto-update expired bookings
    await this.updateExpiredBookings();

    let query = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.customer', 'customer')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .orderBy('booking.id', 'DESC');

    if (role === UserRole.CUSTOMER && userId) {
      query = query.where('booking.customer_id = :userId', { userId });
    }

    const bookings = await query.getMany();

    return bookings.map((booking) => ({
      ...booking,
      customer_name: booking.customer.name,
      customer_email: booking.customer.email,
      vehicle_name: booking.vehicle.vehicle_name,
      type: booking.vehicle.type,
      registration_number: booking.vehicle.registration_number,
    }));
  }

  async findOne(id: number, userId?: number, role?: UserRole) {
    let query = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.customer', 'customer')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .where('booking.id = :id', { id });

    if (role === UserRole.CUSTOMER && userId) {
      query = query.andWhere('booking.customer_id = :userId', { userId });
    }

    const booking = await query.getOne();

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return {
      ...booking,
      customer_name: booking.customer.name,
      customer_email: booking.customer.email,
      vehicle_name: booking.vehicle.vehicle_name,
      type: booking.vehicle.type,
      registration_number: booking.vehicle.registration_number,
    };
  }

  async update(
    id: number,
    updateBookingDto: UpdateBookingDto,
    userId?: number,
    role?: UserRole,
  ) {
    let query = this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.id = :id', { id });

    if (role === UserRole.CUSTOMER) {
      query = query.andWhere('booking.customer_id = :userId', { userId });
    }

    const booking = await query.getOne();

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (updateBookingDto.action === BookingAction.CANCEL) {
      if (role !== UserRole.CUSTOMER) {
        throw new ForbiddenException('Only customers can cancel bookings');
      }

      const startDate = new Date(booking.rent_start_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (startDate <= today) {
        throw new BadRequestException(
          'Cannot cancel booking after start date',
        );
      }

      if (booking.status !== BookingStatus.ACTIVE) {
        throw new BadRequestException('Only active bookings can be cancelled');
      }

      booking.status = BookingStatus.CANCELLED;
      const updatedBooking = await this.bookingRepository.save(booking);

      // Update vehicle availability
      const vehicle = await this.vehicleRepository.findOne({
        where: { id: booking.vehicle_id },
      });
      if (vehicle) {
        vehicle.availability_status = AvailabilityStatus.AVAILABLE;
        await this.vehicleRepository.save(vehicle);
      }

      return updatedBooking;
    } else if (updateBookingDto.action === BookingAction.RETURN) {
      if (role !== UserRole.ADMIN) {
        throw new ForbiddenException(
          'Only admin can mark bookings as returned',
        );
      }

      if (booking.status !== BookingStatus.ACTIVE) {
        throw new BadRequestException(
          'Only active bookings can be marked as returned',
        );
      }

      booking.status = BookingStatus.RETURNED;
      const updatedBooking = await this.bookingRepository.save(booking);

      // Update vehicle availability
      const vehicle = await this.vehicleRepository.findOne({
        where: { id: booking.vehicle_id },
      });
      if (vehicle) {
        vehicle.availability_status = AvailabilityStatus.AVAILABLE;
        await this.vehicleRepository.save(vehicle);
      }

      return updatedBooking;
    }

    throw new BadRequestException('Invalid action');
  }

  private async updateExpiredBookings() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Update expired bookings
    await this.bookingRepository
      .createQueryBuilder()
      .update(Booking)
      .set({ status: BookingStatus.RETURNED })
      .where('status = :status', { status: BookingStatus.ACTIVE })
      .andWhere('rent_end_date < :today', { today })
      .execute();

    // Update vehicle availability for returned bookings
    const returnedBookings = await this.bookingRepository.find({
      where: {
        status: BookingStatus.RETURNED,
        rent_end_date: LessThanOrEqual(today),
      },
      relations: ['vehicle'],
    });

    for (const booking of returnedBookings) {
      if (booking.vehicle) {
        booking.vehicle.availability_status = AvailabilityStatus.AVAILABLE;
        await this.vehicleRepository.save(booking.vehicle);
      }
    }
  }
}

