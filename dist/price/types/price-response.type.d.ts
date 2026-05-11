export interface RootCategory {
    id: string;
    name: string;
    slug: string;
    parent_id: string | null;
    description?: string | null;
    source?: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface PopulatedCategory {
    _id: string;
    name: string;
    slug: string;
    parent_id: string | null;
    description?: string | null;
    source?: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface ProductPayload {
    id: string;
    name: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    category: PopulatedCategory | null;
}
export interface PricePayload {
    priceId?: string;
    product_id?: string;
    wholesale_price: number;
    retail_price: number;
    createdAt: string;
    updatedAt: string;
    product?: ProductPayload;
}
export interface ProductsGroupedResponseItem {
    categoryName: string;
    categoryId: string;
    category: RootCategory;
    data: PricePayload[][];
}
export type PriceResponse = ProductsGroupedResponseItem[];
