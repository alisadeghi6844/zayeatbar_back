import {
  Entity,
  Column,
  Index,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('otps')
export class Otp {
  @ApiProperty({
    description: 'Unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Phone number for OTP',
    example: '+1234567890',
  })
  @Column({
    type: 'varchar',
    length: 20,
  })
  @Index()
  phone: string;

  @ApiProperty({
    description: 'OTP code',
    example: '123456',
  })
  @Column({
    type: 'varchar',
    length: 10,
  })
  code: string;

  @ApiProperty({
    description: 'OTP expiration timestamp',
    example: '2024-01-01T00:02:00.000Z',
  })
  @Column({
    type: 'timestamp',
  })
  expiresAt: Date;

  @ApiProperty({
    description: 'Whether the OTP has been used',
    example: false,
  })
  @Column({
    type: 'boolean',
    default: false,
  })
  isUsed: boolean;

  @ApiProperty({
    description: 'Failed verification attempts for this OTP (wrong code)',
    example: 0,
    default: 0,
  })
  @Column({
    type: 'int',
    default: 0,
  })
  attempts: number;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  createdAt: Date;

  constructor() {
    // Set expiration to 2 minutes from creation
    if (!this.expiresAt) {
      this.expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
    }
  }
}
