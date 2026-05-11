import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';
export declare class ProductAttributeValue extends UuidBaseEntity {
    productId: string;
    attribute: CategoryAttribute;
    attributeId: string;
    value: string;
}
