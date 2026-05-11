import { SortQueryDto } from '../../../common/dto/sort-query.dto';
export declare class BlogCategoriesQueryDto extends SortQueryDto {
    name?: string;
    slug?: string;
    isActive?: boolean;
    parentId?: string;
    seoTitle?: string;
    seoDescription?: string;
    seoTag?: string;
    page?: number;
    limit?: number;
}
