import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { IsIranianMobile } from '../../../common/validations/is-iranian-mobile.validator';

const trimToUndefined = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null) return undefined;
  const trimmed = String(value).trim();
  return trimmed.length ? trimmed : undefined;
};

export class CreateContactMessageDto {
  @ApiProperty({ example: 'علی' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @ApiProperty({ example: 'محمدی' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @ApiProperty({ example: '09123456789' })
  @Transform(trimToUndefined)
  @IsString()
  @IsIranianMobile()
  phone: string;

  @ApiPropertyOptional({ example: 'ali@example.com' })
  @Transform(trimToUndefined)
  @IsOptional()
  @IsEmail()
  @MaxLength(200)
  email?: string;

  @ApiProperty({ example: 'پیشنهاد همکاری' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  subject: string;

  @ApiProperty({ example: 'لطفا برای همکاری سازمانی با من تماس بگیرید.' })
  @Transform(trimToUndefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(3000)
  message: string;
}
