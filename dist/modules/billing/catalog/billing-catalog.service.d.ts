import { Repository } from 'typeorm';
import { FeatureValueType } from '../../../common/enums';
import { FeaturePlan } from '../feature/entities/feature-plan.entity';
import { SubscriptionPlan } from '../subscription/entities/subscription-plan.entity';
type FeatureActivationMode = 'BOOLEAN_FLAG' | 'USAGE_COUNT' | 'TIME_WINDOW';
export interface BillingCatalogSubscriptionItem {
    code: string;
    name: string;
    type: string;
    durationDays: number;
    priceAmount: string;
}
export interface BillingCatalogFeatureItem {
    code: string;
    name: string;
    featureCode: string;
    featureName: string;
    valueType: FeatureValueType;
    activationMode: FeatureActivationMode;
    priceAmount: string;
    grantValueBoolean: boolean | null;
    grantCount: number | null;
    grantDurationDays: number | null;
}
export declare class BillingCatalogService {
    private readonly subscriptionPlanRepo;
    private readonly featurePlanRepo;
    constructor(subscriptionPlanRepo: Repository<SubscriptionPlan>, featurePlanRepo: Repository<FeaturePlan>);
    listActiveSubscriptionPlans(): Promise<BillingCatalogSubscriptionItem[]>;
    listActiveFeaturePlans(): Promise<BillingCatalogFeatureItem[]>;
    private toActivationMode;
}
export {};
