import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BusinessCategoryDto } from './business-category.dto';
import { UserMarketSide, UserType } from '../../../common/enums';

export class UserPublicResponseDto {
  @ApiProperty({
    description: 'User unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'User phone number. Returned only for authenticated requests',
  })
  phone?: string;

  @ApiPropertyOptional()
  avatarPath?: string;

  @ApiPropertyOptional({
    description: 'Avatar public URL/path',
  })
  avatar?: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional({
    description:
      'Stored province value (typically location province id UUID from GET /provinces)',
  })
  province?: string;

  @ApiPropertyOptional({
    description:
      'Stored city value (typically location city id UUID from GET /cities)',
  })
  city?: string;

  @ApiPropertyOptional({ description: 'Persian province name (resolved from province id when applicable)' })
  provinceName?: string;

  @ApiPropertyOptional({ description: 'Persian city name (resolved from city id when applicable)' })
  cityName?: string;

  @ApiPropertyOptional({
    nullable: true,
    description:
      'معرفی/توضیح عمومی پروفایل؛ اختیاری؛ برای رسیدن به LEVEL_2 احراز هویت لازم نیست',
    maxLength: 2000,
  })
  description?: string | null;

  @ApiProperty({ enum: UserType })
  userType: UserType;

  @ApiPropertyOptional()
  companyName?: string;

  @ApiPropertyOptional({ enum: UserMarketSide, nullable: true })
  marketSide?: UserMarketSide | null;

  @ApiPropertyOptional({
    type: [BusinessCategoryDto],
    description:
      'زمینه‌های فعالیت (دستهٔ والد کسب‌وکار)؛ هر آیتم شامل `id` و `name` پس از resolve در سرور است',
  })
  businessCategoryIds?: BusinessCategoryDto[] | null;

  @ApiProperty()
  isVerified: boolean;

  @ApiProperty()
  createdAt: Date;
}
