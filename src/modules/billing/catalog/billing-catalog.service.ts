import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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

@Injectable()
export class BillingCatalogService {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly subscriptionPlanRepo: Repository<SubscriptionPlan>,
    @InjectRepository(FeaturePlan)
    private readonly featurePlanRepo: Repository<FeaturePlan>,
  ) {}

  async listActiveSubscriptionPlans(): Promise<BillingCatalogSubscriptionItem[]> {
    const rows = await this.subscriptionPlanRepo.find({
      where: { isActive: true },
      order: { type: 'ASC', durationDays: 'ASC', createdAt: 'ASC' },
      take: 500,
    });

    return rows.map((row) => ({
      code: row.code,
      name: row.name,
      type: row.type,
      durationDays: row.durationDays,
      priceAmount: row.priceAmount,
    }));
  }

  async listActiveFeaturePlans(): Promise<BillingCatalogFeatureItem[]> {
    const rows = await this.featurePlanRepo.find({
      where: { isActive: true },
      relations: { feature: true },
      order: { createdAt: 'ASC' },
      take: 500,
    });

    return rows.map((row) => ({
      code: row.code,
      name: row.name,
      featureCode: row.feature.code,
      featureName: row.feature.name,
      valueType: row.valueType,
      activationMode: this.toActivationMode(row.valueType),
      priceAmount: row.priceAmount,
      grantValueBoolean: row.grantValueBoolean,
      grantCount: row.grantCount,
      grantDurationDays: row.grantDurationDays,
    }));
  }

  private toActivationMode(valueType: FeatureValueType): FeatureActivationMode {
    switch (valueType) {
      case FeatureValueType.BOOLEAN:
        return 'BOOLEAN_FLAG';
      case FeatureValueType.COUNT:
        return 'USAGE_COUNT';
      case FeatureValueType.DURATION:
        return 'TIME_WINDOW';
      default:
        return 'BOOLEAN_FLAG';
    }
  }
}
