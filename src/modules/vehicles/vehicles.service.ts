import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle, AvailabilityStatus } from '../../entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Booking, BookingStatus } from '../../entities/booking.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async create(createVehicleDto: CreateVehicleDto) {
    const existingVehicle = await this.vehicleRepository.findOne({
      where: { registration_number: createVehicleDto.registration_number },
    });

    if (existingVehicle) {
      throw new ConflictException('Registration number already exists');
    }

    const vehicle = this.vehicleRepository.create({
      ...createVehicleDto,
      availability_status:
        createVehicleDto.availability_status || AvailabilityStatus.AVAILABLE,
    });

    return this.vehicleRepository.save(vehicle);
  }

  async findAll() {
    return this.vehicleRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const vehicle = await this.vehicleRepository.findOne({ where: { id } });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  async update(id: number, updateVehicleDto: UpdateVehicleDto) {
    const vehicle = await this.vehicleRepository.findOne({ where: { id } });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (updateVehicleDto.registration_number) {
      const existingVehicle = await this.vehicleRepository.findOne({
        where: { registration_number: updateVehicleDto.registration_number },
      });

      if (existingVehicle && existingVehicle.id !== id) {
        throw new ConflictException('Registration number already exists');
      }
    }

    Object.assign(vehicle, updateVehicleDto);
    return this.vehicleRepository.save(vehicle);
  }

  async remove(id: number) {
    const vehicle = await this.vehicleRepository.findOne({ where: { id } });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    const activeBookings = await this.bookingRepository.find({
      where: {
        vehicle_id: id,
        status: BookingStatus.ACTIVE,
      },
    });

    if (activeBookings.length > 0) {
      throw new BadRequestException(
        'Cannot delete vehicle with active bookings',
      );
    }

    await this.vehicleRepository.remove(vehicle);

    return vehicle;
  }
}
