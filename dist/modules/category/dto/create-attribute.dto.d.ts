import { AttributeType } from '../../../common/enums';
export declare class CreateAttributeOptionDto {
    label: string;
    value: string;
}
export declare class CreateAttributeDto {
    name: string;
    key: string;
    type: AttributeType;
    isRequired?: boolean;
    isFilterable?: boolean;
    order?: number;
    options?: CreateAttributeOptionDto[];
}
