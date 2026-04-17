import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsPhoneNumber,
  IsUUID,
  ValidateIf,
  Length,
  MinLength,
} from 'class-validator';
import { UserMarketSide, UserType } from '../../../common/enums';

export class CreateUserDto {
  @ApiProperty({ example: '+989123456789' })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ minLength: 6, example: 'secret123' })
  @IsString()
  @MinLength(6)
  password: string;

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

  @ApiProperty({ enum: UserType, default: UserType.INDIVIDUAL })
  @IsEnum(UserType)
  userType: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @ValidateIf((o: { userType: UserType }) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 200)
  companyName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 100)
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide })
  @IsOptional()
  @IsEnum(UserMarketSide)
  marketSide?: UserMarketSide;
}
