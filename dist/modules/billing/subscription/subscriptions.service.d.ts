import { DataSource, Repository } from 'typeorm';
import { SubscriptionType } from '../../../common/enums';
import { PaymentsService } from '../payment/payments.service';
import { FreeAccessService } from '../free-access/free-access.service';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { UserSubscription } from './entities/user-subscription.entity';
export declare class SubscriptionsService {
    private readonly repo;
    private readonly dataSource;
    private readonly paymentsService;
    private readonly freeAccessService;
    constructor(repo: Repository<UserSubscription>, dataSource: DataSource, paymentsService: PaymentsService, freeAccessService: FreeAccessService);
    createSubscription(userId: string, type: SubscriptionType, durationDays: number): Promise<UserSubscription>;
    purchase(userId: string, dto: PurchaseSubscriptionDto): Promise<UserSubscription>;
    hasActiveSubscription(userId: string, type: SubscriptionType): Promise<boolean>;
    getActiveSubscriptions(userId: string): Promise<UserSubscription[]>;
    getSubscriptionHistory(userId: string): Promise<UserSubscription[]>;
    expireSubscriptionsCron(): Promise<number>;
}
