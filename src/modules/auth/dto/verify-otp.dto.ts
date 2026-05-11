import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Matches,
  IsOptional,
  Length,
  IsEnum,
  ValidateIf,
} from 'class-validator';
import { IsIranianMobile } from '../../../common/validations';
import { UserMarketSide, UserType } from '../../../common/enums';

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

  @ApiPropertyOptional({ example: 'علی' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'محمدی' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  lastName?: string;

  @ApiPropertyOptional({
    example: '8d2a8a40-f216-d674-6a06-4b1ee6d7881a',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  province?: string;

  @ApiPropertyOptional({
    example: 'e246c00b-f167-8e1a-3937-04d618dbae30',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  city?: string;

  @ApiPropertyOptional({ enum: UserType, default: UserType.INDIVIDUAL })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @ValidateIf((o: VerifyOtpDto) => (o.userType ?? UserType.INDIVIDUAL) === UserType.COMPANY)
  @IsString()
  @Length(1, 200)
  companyName?: string;

  @ApiPropertyOptional({ example: 'مدیر' })
  @ValidateIf((o: VerifyOtpDto) => (o.userType ?? UserType.INDIVIDUAL) === UserType.COMPANY)
  @IsString()
  @Length(1, 100)
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide })
  @IsOptional()
  @IsEnum(UserMarketSide)
  marketSide?: UserMarketSide;
}
