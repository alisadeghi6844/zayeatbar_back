export declare class PaginationDto {
    page?: number;
    limit?: number;
}
export declare class PaginationMetaDto {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}
export declare class PaginatedResponseDto<T> {
    data: T[];
    meta: PaginationMetaDto;
}
