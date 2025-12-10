import { IsNumber, IsDateString, IsNotEmpty } from 'class-validator';

export class CreateBookingDto {
  @IsNumber()
  @IsNotEmpty()
  vehicle_id: number;

  @IsDateString()
  @IsNotEmpty()
  rent_start_date: string;

  @IsDateString()
  @IsNotEmpty()
  rent_end_date: string;
}

