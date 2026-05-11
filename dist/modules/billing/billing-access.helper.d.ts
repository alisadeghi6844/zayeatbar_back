import { SubscriptionType } from '../../common/enums';
import { FreeAccessService } from './free-access/free-access.service';
import { FeaturesService } from './feature/features.service';
import { SubscriptionsService } from './subscription/subscriptions.service';
export declare class BillingAccessHelper {
    private readonly featuresService;
    private readonly subscriptionsService;
    private readonly freeAccessService;
    constructor(featuresService: FeaturesService, subscriptionsService: SubscriptionsService, freeAccessService: FreeAccessService);
    hasFeature(userId: string, code: string, listingId?: string): Promise<boolean>;
    hasSubscription(userId: string, type: SubscriptionType): Promise<boolean>;
}
