import { ListingPriceType, ListingPriceUnit, ListingQuantityUnit, ListingType } from '../../../common/enums';
import { ListingAttributeInputDto } from './listing-attribute-input.dto';
export declare class CreateListingDto {
    title: string;
    type: ListingType;
    categoryId: string;
    quantity: number;
    unit: ListingQuantityUnit;
    description?: string;
    province: string;
    city: string;
    priceType: ListingPriceType;
    priceAmount?: number | null;
    priceUnit?: ListingPriceUnit | null;
    currency?: string;
    isActive?: boolean;
    attributes?: ListingAttributeInputDto[];
    images?: unknown[];
}
