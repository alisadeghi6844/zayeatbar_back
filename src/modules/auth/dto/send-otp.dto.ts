import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { IsIranianMobile } from '../../../common/validations';

export class SendOtpDto {
  @ApiProperty({
    description: 'Iranian mobile (09…, +98…, 989…, etc.)',
    example: '09123456789',
  })
  @IsString()
  @IsNotEmpty()
  @IsIranianMobile()
  phone: string;
}
