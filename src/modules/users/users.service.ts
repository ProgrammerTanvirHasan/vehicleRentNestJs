import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { Booking, BookingStatus } from '../../entities/booking.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async findAll() {
    return this.userRepository.find({
      select: ['id', 'name', 'email', 'phone', 'role'],
    });
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'name', 'email', 'phone', 'role'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto, currentUser: any) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateUserDto.email) {
      const emailExists = await this.userRepository.findOne({
        where: { email: updateUserDto.email.toLowerCase() },
      });

      if (emailExists && emailExists.id !== id) {
        throw new ConflictException('Email already exists');
      }

      user.email = updateUserDto.email.toLowerCase();
    }

    if (updateUserDto.name !== undefined) {
      user.name = updateUserDto.name;
    }

    if (updateUserDto.phone !== undefined) {
      user.phone = updateUserDto.phone;
    }

    if (updateUserDto.role !== undefined) {
      user.role = updateUserDto.role;
    }

    return this.userRepository.save(user);
  }

  async remove(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const activeBookings = await this.bookingRepository.find({
      where: {
        customer_id: id,
        status: BookingStatus.ACTIVE,
      },
    });

    if (activeBookings.length > 0) {
      throw new BadRequestException('Cannot delete user with active bookings');
    }

    await this.userRepository.remove(user);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }
}
