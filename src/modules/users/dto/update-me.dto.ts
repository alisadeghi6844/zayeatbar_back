import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  Matches,
  IsString,
  Length,
  MaxLength,
  ValidateIf,
  IsArray,
  IsUUID,
  ArrayMinSize,
} from 'class-validator';
import { UserMarketSide, UserType } from '../../../common/enums';

export class UpdateMeDto {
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

  @ApiPropertyOptional({ example: '0012345678' })
  @IsOptional()
  @Matches(/^\d{10}$/)
  nationalCode?: string;

  @ApiPropertyOptional({ enum: UserType, default: UserType.INDIVIDUAL })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ example: 'شرکت نمونه' })
  @ValidateIf((o: UpdateMeDto) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 200)
  companyName?: string;

  @ApiPropertyOptional({ example: '14001234567' })
  @ValidateIf((o: UpdateMeDto) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 50)
  companyNationalId?: string;

  @ApiPropertyOptional({ example: 'مدیر' })
  @ValidateIf((o: UpdateMeDto) => o.userType === UserType.COMPANY)
  @IsString()
  @Length(1, 100)
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide })
  @ValidateIf((o: UpdateMeDto) => o.marketSide !== undefined)
  @IsEnum(UserMarketSide)
  marketSide?: UserMarketSide;

  @ApiPropertyOptional({
    nullable: true,
    description:
      'توضیح / معرفی کوتاه پروفایل؛ کاملاً اختیاری و برای رسیدن به LEVEL_2 احراز هویت الزامی نیست. با `null` یا رشته خالی می‌توان پاک کرد.',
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

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', format: 'uuid' },
    description: 'Business category IDs - required if marketSide is SELLER or BOTH',
    example: ['550e8400-e29b-41d4-a716-446655440000'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  businessCategoryIds?: string[];
}
