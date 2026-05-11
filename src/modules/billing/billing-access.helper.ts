import { Injectable } from '@nestjs/common';
import { SubscriptionType } from '../../common/enums';
import { FreeAccessService } from './free-access/free-access.service';
import { FeaturesService } from './feature/features.service';
import { SubscriptionsService } from './subscription/subscriptions.service';

/**
 * Thin façade for guards / other modules to check entitlements without touching User.
 */
@Injectable()
export class BillingAccessHelper {
  constructor(
    private readonly featuresService: FeaturesService,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly freeAccessService: FreeAccessService,
  ) {}

  async hasFeature(
    userId: string,
    code: string,
    listingId?: string,
  ): Promise<boolean> {
    if (await this.freeAccessService.isGlobalFreeForFeatures()) {
      return true;
    }
    return this.featuresService.hasFeature(userId, code, listingId);
  }

  async hasSubscription(userId: string, type: SubscriptionType): Promise<boolean> {
    if (await this.freeAccessService.isGlobalFreeForSubscriptions()) {
      return true;
    }
    return this.subscriptionsService.hasActiveSubscription(userId, type);
  }
}
