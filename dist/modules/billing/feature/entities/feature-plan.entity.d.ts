import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { FeatureValueType } from '../../../../common/enums';
import { Feature } from './feature.entity';
export declare class FeaturePlan extends UuidBaseEntity {
    code: string;
    name: string;
    featureId: string;
    feature: Feature;
    valueType: FeatureValueType;
    grantValueBoolean: boolean | null;
    grantCount: number | null;
    grantDurationDays: number | null;
    priceAmount: string;
    isActive: boolean;
}
