import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean,
  Length,
  MaxLength,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { UserType, UserVerificationLevel } from '../../../common/enums';

export class AdminUpdateUserDto {
  @ApiPropertyOptional({ example: 'علی' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'صادقی' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  lastName?: string;

  @ApiPropertyOptional({ enum: UserType })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  companyName?: string;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  companyNationalId?: string;

  @ApiPropertyOptional({ example: 'مدیر فروش' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  role?: string;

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

  @ApiPropertyOptional({
    nullable: true,
    description:
      'معرفی/توضیح پروفایل؛ اختیاری و برای LEVEL_2 احراز هویت لازم نیست. پاک کردن: null یا خالی بعد از trim',
    maxLength: 2000,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === null || value === undefined) return value;
    if (typeof value === 'string') {
      const t = value.trim();
      return t.length === 0 ? '' : value;
    }
    return value;
  })
  @ValidateIf((_object: unknown, v: unknown) => v !== null && v !== undefined && v !== '')
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @ApiPropertyOptional({ example: 'uuid-of-avatar-file' })
  @IsOptional()
  @IsUUID()
  avatarFileId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return value.toLowerCase() === 'true';
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ enum: UserVerificationLevel })
  @IsOptional()
  @IsEnum(UserVerificationLevel)
  verificationLevel?: UserVerificationLevel;
}
