import { ListingPriceType, ListingPriceUnit, ListingQuantityUnit, ListingSort, ListingStatus, ListingType } from '../../../common/enums';
import { SortQueryDto } from '../../../common/dto/sort-query.dto';
export declare class ListingsQueryDto extends SortQueryDto {
    type?: ListingType;
    priceType?: ListingPriceType;
    status?: ListingStatus;
    expired?: boolean;
    categoryId?: string;
    ownerId?: string;
    city?: string;
    province?: string;
    title?: string;
    search?: string;
    minMatchPercent?: number;
    unit?: ListingQuantityUnit;
    priceUnit?: ListingPriceUnit;
    currency?: string;
    isFeatured?: boolean;
    showOnHomePage?: boolean;
    minPrice?: number;
    maxPrice?: number;
    createdFrom?: string;
    createdTo?: string;
    page?: number;
    limit?: number;
    sort?: ListingSort;
}
