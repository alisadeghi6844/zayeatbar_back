import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BusinessCategoryDto } from './business-category.dto';
import {
  FeatureValueType,
  SubscriptionType,
  UserVerificationLevel,
  UserMarketSide,
  UserType,
} from '../../../common/enums';

class MeSubscriptionCatalogItemDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: SubscriptionType })
  type: SubscriptionType;

  @ApiProperty()
  durationDays: number;

  @ApiProperty()
  priceAmount: string;
}

class MeFeatureCatalogItemDto {
  @ApiProperty()
  code: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  featureCode: string;

  @ApiProperty()
  featureName: string;

  @ApiProperty({ enum: FeatureValueType })
  valueType: FeatureValueType;

  @ApiProperty({
    enum: ['BOOLEAN_FLAG', 'USAGE_COUNT', 'TIME_WINDOW'],
  })
  activationMode: 'BOOLEAN_FLAG' | 'USAGE_COUNT' | 'TIME_WINDOW';

  @ApiProperty()
  priceAmount: string;

  @ApiPropertyOptional({ nullable: true })
  grantValueBoolean?: boolean | null;

  @ApiPropertyOptional({ nullable: true })
  grantCount?: number | null;

  @ApiPropertyOptional({ nullable: true })
  grantDurationDays?: number | null;
}

class MeActiveSubscriptionItemDto {
  @ApiProperty({ enum: SubscriptionType })
  type: SubscriptionType;

  @ApiProperty()
  startAt: Date;

  @ApiProperty()
  endAt: Date;
}

class MeActiveFeatureItemDto {
  @ApiProperty()
  featureCode: string;

  @ApiProperty()
  featureName: string;

  @ApiProperty({ enum: FeatureValueType })
  valueType: FeatureValueType;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  listingId?: string | null;

  @ApiPropertyOptional({ nullable: true })
  remainingCount?: number | null;

  @ApiPropertyOptional({ nullable: true })
  startAt?: Date | null;

  @ApiPropertyOptional({ nullable: true })
  endAt?: Date | null;
}

class MeBillingContextDto {
  @ApiProperty({ type: [MeSubscriptionCatalogItemDto] })
  subscriptionCatalog: MeSubscriptionCatalogItemDto[];

  @ApiProperty({ type: [MeFeatureCatalogItemDto] })
  featureCatalog: MeFeatureCatalogItemDto[];

  @ApiProperty({ type: [MeActiveSubscriptionItemDto] })
  activeSubscriptions: MeActiveSubscriptionItemDto[];

  @ApiProperty({ type: [MeActiveFeatureItemDto] })
  activeFeatures: MeActiveFeatureItemDto[];
}

export class UserResponseDto {
  @ApiProperty({
    description: 'User unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({ example: '+989123456789' })
  phone: string;

  @ApiPropertyOptional()
  avatarPath?: string;

  @ApiPropertyOptional({
    description: 'Avatar public URL/path (alias of avatarPath)',
  })
  avatar?: string;

  @ApiPropertyOptional()
  nationalCode?: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional()
  province?: string;

  @ApiPropertyOptional()
  city?: string;

  @ApiPropertyOptional({
    nullable: true,
    maxLength: 2000,
    description:
      'معرفی/توضیح پروفایل؛ کاملاً اختیاری و برای ارتقا به LEVEL_2 احراز هویت الزام نیست',
  })
  description?: string | null;

  @ApiProperty({ enum: UserType })
  userType: UserType;

  @ApiPropertyOptional()
  companyName?: string;

  @ApiPropertyOptional()
  companyNationalId?: string;

  @ApiPropertyOptional()
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide, nullable: true })
  marketSide?: UserMarketSide | null;

  @ApiPropertyOptional({
    type: [BusinessCategoryDto],
    description: 'Business category IDs',
  })
  businessCategoryIds?: BusinessCategoryDto[] | null;

  @ApiProperty()
  isVerified: boolean;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  isBanned: boolean;

  @ApiProperty({ enum: UserVerificationLevel })
  verificationLevel: UserVerificationLevel;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional({
    type: MeBillingContextDto,
    description:
      'Billing context for frontend: active catalogs + currently active user entitlements',
  })
  billing?: MeBillingContextDto;
}
