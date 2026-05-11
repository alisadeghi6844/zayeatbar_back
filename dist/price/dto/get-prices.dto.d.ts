export declare class GetPricesDto {
    name?: string;
    category_id?: string;
    from_date?: string;
    to_date?: string;
    min_price?: number;
    max_price?: number;
    price_from?: number;
    price_to?: number;
    price_type?: 'any' | 'wholesale' | 'retail';
}
