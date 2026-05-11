import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { FeatureValueType } from '../../../../common/enums';
import { UserFeature } from './user-feature.entity';
export declare class Feature extends UuidBaseEntity {
    code: string;
    name: string;
    valueType: FeatureValueType;
    userFeatures: UserFeature[];
}
