import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { DiscountTarget, DiscountType } from '../../../../common/enums';
export declare class DiscountCode extends UuidBaseEntity {
    code: string;
    name: string;
    type: DiscountType;
    value: number;
    target: DiscountTarget;
    startsAt: Date | null;
    endsAt: Date | null;
    maxTotalUses: number | null;
    maxUsesPerUser: number | null;
    isActive: boolean;
}
