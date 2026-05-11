export declare class ListingSearchQueryDto {
    q?: string;
    type?: 'SELL' | 'BUY';
    categoryId?: string;
    province?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    isFeatured?: boolean;
    page?: number;
    limit?: number;
    minMatchPercent?: number;
}
