import { DiscountTarget, DiscountType, FeatureValueType, SubscriptionType } from '../../../common/enums';
export declare class AdminBillingPageQueryDto {
    page?: number;
    limit?: number;
}
export declare class AdminCreateSubscriptionPlanDto {
    code: string;
    name: string;
    type: SubscriptionType;
    durationDays: number;
    priceAmount: string;
    isActive?: boolean;
}
export declare class AdminUpdateSubscriptionPlanDto {
    name?: string;
    durationDays?: number;
    priceAmount?: string;
    isActive?: boolean;
}
export declare class AdminCreateFeaturePlanDto {
    code: string;
    name: string;
    featureId: string;
    valueType: FeatureValueType;
    grantValueBoolean?: boolean;
    grantCount?: number;
    grantDurationDays?: number;
    priceAmount: string;
    isActive?: boolean;
}
export declare class AdminUpdateFeaturePlanDto {
    name?: string;
    grantValueBoolean?: boolean;
    grantCount?: number;
    grantDurationDays?: number;
    priceAmount?: string;
    isActive?: boolean;
}
export declare class AdminCreateDiscountCodeDto {
    code: string;
    name: string;
    type: DiscountType;
    value: number;
    target: DiscountTarget;
    startsAt?: string;
    endsAt?: string;
    maxTotalUses?: number;
    maxUsesPerUser?: number;
    isActive?: boolean;
}
export declare class AdminUpdateDiscountCodeDto {
    name?: string;
    value?: number;
    startsAt?: string;
    endsAt?: string;
    maxTotalUses?: number;
    maxUsesPerUser?: number;
    isActive?: boolean;
}
export declare class AdminAssignDiscountCodeDto {
    userId: string;
    code: string;
    note?: string;
}
export declare class AdminGrantSubscriptionFromPlanDto {
    userId: string;
    planCode: string;
}
export declare class AdminGrantFeatureFromPlanDto {
    userId: string;
    planCode: string;
    listingId?: string;
}
export declare class AdminUpdateUserSubscriptionDto {
    isActive?: boolean;
    startAt?: string;
    endAt?: string;
}
export declare class AdminRewardUserDto {
    userId: string;
    subscriptionPlanCode?: string;
    featurePlanCode?: string;
    listingId?: string;
    discountCode?: string;
    note?: string;
}
