import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
export declare class GlobalFreeAccessWindow extends UuidBaseEntity {
    startsAt: Date;
    endsAt: Date;
    isActive: boolean;
    note: string | null;
    appliesToSubscriptions: boolean;
    appliesToFeatures: boolean;
}
