import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';
export declare class AttributeOption extends UuidBaseEntity {
    attribute: CategoryAttribute;
    attributeId: string;
    label: string;
    value: string;
}
