import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { AttributeType } from '../../../common/enums';
import { Category } from './category.entity';
import { AttributeOption } from './attribute-option.entity';
export declare class CategoryAttribute extends UuidBaseEntity {
    category: Category;
    categoryId: string;
    name: string;
    key: string;
    type: AttributeType;
    isRequired: boolean;
    isFilterable: boolean;
    order: number;
    options: AttributeOption[];
}
