import { IsEnum, IsNotEmpty } from 'class-validator';

export enum BookingAction {
  CANCEL = 'cancel',
  RETURN = 'return',
}

export class UpdateBookingDto {
  @IsEnum(BookingAction)
  @IsNotEmpty()
  action: BookingAction;
}

