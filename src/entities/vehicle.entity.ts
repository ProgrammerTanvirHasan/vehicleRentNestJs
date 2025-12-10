import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Booking } from './booking.entity';

export enum VehicleType {
  CAR = 'car',
  BIKE = 'bike',
  VAN = 'van',
  SUV = 'SUV',
}

export enum AvailabilityStatus {
  AVAILABLE = 'available',
  BOOKED = 'booked',
}

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  vehicle_name: string;

  @Column({
    type: 'varchar',
    length: 10,
    enum: VehicleType,
  })
  type: VehicleType;

  @Column({ type: 'varchar', length: 50, unique: true })
  registration_number: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  daily_rent_price: number;

  @Column({
    type: 'varchar',
    length: 10,
    enum: AvailabilityStatus,
    default: AvailabilityStatus.AVAILABLE,
  })
  availability_status: AvailabilityStatus;

  @OneToMany(() => Booking, (booking) => booking.vehicle)
  bookings: Booking[];

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updated_at: Date;
}

