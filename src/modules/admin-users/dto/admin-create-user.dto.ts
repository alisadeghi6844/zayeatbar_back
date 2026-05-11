import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  ValidateIf,
} from 'class-validator';
import { SystemRole, UserMarketSide, UserType } from '../../../common/enums';

export class AdminCreateUserDto {
  @ApiProperty({
    description: 'Iranian mobile; accepts 09…, 9…, +989… (stored as +989…)',
    example: '09123456789',
  })
  @IsString()
  @Length(8, 20)
  phone: string;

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

  @ApiPropertyOptional({ format: 'email' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value !== 'string' ? value : value.trim() || undefined,
  )
  @IsEmail()
  email?: string;

  @ApiProperty({ enum: UserType, default: UserType.INDIVIDUAL })
  @IsEnum(UserType)
  userType: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @ValidateIf((o: AdminCreateUserDto) => o.userType === UserType.COMPANY)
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

  @ApiPropertyOptional({ example: '8d2a8a40-f216-d674-6a06-4b1ee6d7881a' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  province?: string;

  @ApiPropertyOptional({ example: 'e246c00b-f167-8e1a-3937-04d618dbae30' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  city?: string;

  @ApiPropertyOptional({ enum: UserMarketSide })
  @IsOptional()
  @IsEnum(UserMarketSide)
  marketSide?: UserMarketSide;

  @ApiPropertyOptional({
    enum: SystemRole,
    default: SystemRole.USER,
    description: 'Initial system role (defaults to USER)',
  })
  @IsOptional()
  @IsEnum(SystemRole)
  systemRole?: SystemRole;
}
