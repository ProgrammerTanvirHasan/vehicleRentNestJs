import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { UserRole } from '../../entities/user.entity';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.CUSTOMER)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(
    @Body() createBookingDto: CreateBookingDto,
    @GetUser() user: any,
  ) {
    const booking = await this.bookingsService.create(
      createBookingDto,
      user.id,
    );
    return {
      success: true,
      message: 'Booking created successfully',
      data: booking,
    };
  }

  @Get()
  async findAll(@GetUser() user: any) {
    const bookings = await this.bookingsService.findAll(user.id, user.role);
    return {
      success: true,
      data: bookings,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @GetUser() user: any) {
    const booking = await this.bookingsService.findOne(
      parseInt(id, 10),
      user.id,
      user.role,
    );
    return {
      success: true,
      data: booking,
    };
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto,
    @GetUser() user: any,
  ) {
    const booking = await this.bookingsService.update(
      parseInt(id, 10),
      updateBookingDto,
      user.id,
      user.role,
    );

    const message =
      updateBookingDto.action === 'cancel'
        ? 'Booking cancelled successfully'
        : 'Booking marked as returned successfully';

    return {
      success: true,
      message,
      data: booking,
    };
  }
}

