import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { PaymentStatus, PaymentType } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';
export declare class Payment extends UuidBaseEntity {
    userId: string;
    user: User;
    amount: string;
    type: PaymentType;
    status: PaymentStatus;
    refId: string;
}
