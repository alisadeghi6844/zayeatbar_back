import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsPhoneNumber,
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
