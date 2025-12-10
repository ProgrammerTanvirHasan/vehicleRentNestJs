import {
  IsString,
  IsEnum,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { VehicleType, AvailabilityStatus } from '../../../entities/vehicle.entity';

export class CreateVehicleDto {
  @IsString()
  vehicle_name: string;

  @IsEnum(VehicleType)
  type: VehicleType;

  @IsString()
  registration_number: string;

  @IsNumber()
  @IsPositive()
  daily_rent_price: number;

  @IsOptional()
  @IsEnum(AvailabilityStatus)
  availability_status?: AvailabilityStatus;
}

