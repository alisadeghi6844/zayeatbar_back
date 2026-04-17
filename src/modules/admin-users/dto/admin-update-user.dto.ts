import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean,
  Length,
  IsUUID,
} from 'class-validator';
import { UserType } from '../../../common/enums';
import { Transform } from 'class-transformer';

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
    example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  province?: string;

  @ApiPropertyOptional({
    example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  city?: string;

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
}
