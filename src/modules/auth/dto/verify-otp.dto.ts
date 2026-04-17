import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { IsIranianMobile } from '../../../common/validations';

export class VerifyOtpDto {
  @ApiProperty({
    description: 'Iranian mobile (same normalization as send-otp)',
    example: '09123456789',
  })
  @IsString()
  @IsNotEmpty()
  @IsIranianMobile()
  phone: string;

  @ApiProperty({
    description: '5-digit OTP from SMS',
    example: '48291',
  })
  @IsString()
  @Matches(/^\d{5}$/, { message: 'OTP must be exactly 5 digits' })
  code: string;
}
