import type { Request } from 'express';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { SubscriptionsService } from './subscriptions.service';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    getActive(req: Request): Promise<import("./entities/user-subscription.entity").UserSubscription[]>;
    getHistory(req: Request): Promise<import("./entities/user-subscription.entity").UserSubscription[]>;
    purchase(req: Request, dto: PurchaseSubscriptionDto): Promise<import("./entities/user-subscription.entity").UserSubscription>;
}
