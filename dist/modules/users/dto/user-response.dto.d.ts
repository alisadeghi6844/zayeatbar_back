import { BusinessCategoryDto } from './business-category.dto';
import { FeatureValueType, SubscriptionType, UserVerificationLevel, UserMarketSide, UserType } from '../../../common/enums';
declare class MeSubscriptionCatalogItemDto {
    code: string;
    name: string;
    type: SubscriptionType;
    durationDays: number;
    priceAmount: string;
}
declare class MeFeatureCatalogItemDto {
    code: string;
    name: string;
    featureCode: string;
    featureName: string;
    valueType: FeatureValueType;
    activationMode: 'BOOLEAN_FLAG' | 'USAGE_COUNT' | 'TIME_WINDOW';
    priceAmount: string;
    grantValueBoolean?: boolean | null;
    grantCount?: number | null;
    grantDurationDays?: number | null;
}
declare class MeActiveSubscriptionItemDto {
    type: SubscriptionType;
    startAt: Date;
    endAt: Date;
}
declare class MeActiveFeatureItemDto {
    featureCode: string;
    featureName: string;
    valueType: FeatureValueType;
    listingId?: string | null;
    remainingCount?: number | null;
    startAt?: Date | null;
    endAt?: Date | null;
}
declare class MeBillingContextDto {
    subscriptionCatalog: MeSubscriptionCatalogItemDto[];
    featureCatalog: MeFeatureCatalogItemDto[];
    activeSubscriptions: MeActiveSubscriptionItemDto[];
    activeFeatures: MeActiveFeatureItemDto[];
}
export declare class UserResponseDto {
    id: string;
    phone: string;
    avatarPath?: string;
    avatar?: string;
    nationalCode?: string;
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    description?: string | null;
    userType: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    marketSide?: UserMarketSide | null;
    businessCategoryIds?: BusinessCategoryDto[] | null;
    isVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    verificationLevel: UserVerificationLevel;
    createdAt: Date;
    updatedAt: Date;
    billing?: MeBillingContextDto;
}
export {};
