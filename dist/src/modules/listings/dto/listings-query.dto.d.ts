import { ListingStatus, ListingType } from '../../../common/enums';
export declare class ListingsQueryDto {
    type?: ListingType;
    status?: ListingStatus;
    expired?: boolean;
    categoryId?: string;
    city?: string;
    province?: string;
    title?: string;
    page?: number;
    limit?: number;
}
