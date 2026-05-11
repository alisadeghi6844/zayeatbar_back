import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  ValidateIf,
  Length,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { UserMarketSide, UserType } from '../../../common/enums';

export class CompleteProfileDto {
  @ApiProperty({ example: 'علی' })
  @IsString()
  @Length(1, 100)
  firstName: string;

  @ApiProperty({ example: 'محمدی' })
  @IsString()
  @Length(1, 100)
  lastName: string;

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
  @ValidateIf((o: { userType: UserType }) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 200)
  companyName?: string;

  @ApiPropertyOptional({ example: 'مدیر' })
  @ValidateIf((o: { userType: UserType }) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 100)
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide })
  @ValidateIf((o: { marketSide?: UserMarketSide }) => o.marketSide !== undefined)
  @IsEnum(UserMarketSide)
  marketSide?: UserMarketSide;

  @ApiPropertyOptional({
    maxLength: 2000,
    description:
      'توضیح پروفایل؛ کاملاً اختیاری و برای رسیدن به LEVEL_2 احراز هویت لازم نیست',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}
