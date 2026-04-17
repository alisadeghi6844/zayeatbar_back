import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsPhoneNumber,
  IsString,
  MinLength,
  IsOptional,
  IsEnum,
  ValidateIf,
  Length,
} from 'class-validator';
import { UserMarketSide, UserType } from '../../../common/enums';

export class RegisterDto {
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

  @ApiPropertyOptional({ enum: UserType, default: UserType.INDIVIDUAL })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @ValidateIf((o: { userType?: UserType }) => o.userType === UserType.COMPANY)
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
