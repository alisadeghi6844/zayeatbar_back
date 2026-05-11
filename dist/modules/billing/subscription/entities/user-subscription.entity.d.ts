import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { SubscriptionType } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';
export declare class UserSubscription extends UuidBaseEntity {
    userId: string;
    user: User;
    type: SubscriptionType;
    startAt: Date;
    endAt: Date;
    isActive: boolean;
}
