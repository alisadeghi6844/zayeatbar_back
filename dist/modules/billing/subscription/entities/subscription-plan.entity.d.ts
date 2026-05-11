import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { SubscriptionType } from '../../../../common/enums';
export declare class SubscriptionPlan extends UuidBaseEntity {
    code: string;
    name: string;
    type: SubscriptionType;
    durationDays: number;
    priceAmount: string;
    isActive: boolean;
}
