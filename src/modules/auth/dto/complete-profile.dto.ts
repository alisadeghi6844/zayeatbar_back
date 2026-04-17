import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, ValidateIf, Length, IsUUID } from 'class-validator';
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

  @ApiProperty({
    example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
    format: 'uuid',
  })
  @IsUUID()
  province: string;

  @ApiProperty({
    example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
    format: 'uuid',
  })
  @IsUUID()
  city: string;

  @ApiProperty({ enum: UserType })
  @IsEnum(UserType)
  userType: UserType;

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
}
