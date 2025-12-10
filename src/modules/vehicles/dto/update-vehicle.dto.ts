import {
  IsString,
  IsEnum,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { VehicleType, AvailabilityStatus } from '../../../entities/vehicle.entity';

export class UpdateVehicleDto {
  @IsOptional()
  @IsString()
  vehicle_name?: string;

  @IsOptional()
  @IsEnum(VehicleType)
  type?: VehicleType;

  @IsOptional()
  @IsString()
  registration_number?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  daily_rent_price?: number;

  @IsOptional()
  @IsEnum(AvailabilityStatus)
  availability_status?: AvailabilityStatus;
}

