import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { User } from '../../../users/entities/user.entity';
import { DiscountCode } from './discount-code.entity';
export declare class UserDiscountCode extends UuidBaseEntity {
    userId: string;
    user: User;
    discountCodeId: string;
    discountCode: DiscountCode;
    assignedAt: Date | null;
    useCount: number;
    isActive: boolean;
    note: string | null;
}
