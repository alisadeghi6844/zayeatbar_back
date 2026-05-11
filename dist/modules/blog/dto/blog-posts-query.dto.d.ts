import { BlogPostStatus } from '../../../common/enums';
import { SortQueryDto } from '../../../common/dto/sort-query.dto';
export declare class BlogPostsQueryDto extends SortQueryDto {
    search?: string;
    title?: string;
    subtitle?: string;
    slug?: string;
    categoryId?: string;
    categorySlug?: string;
    relatedCategoryId?: string;
    relatedTags?: string[];
    excludeId?: string;
    status?: BlogPostStatus;
    isFeatured?: boolean;
    seoTitle?: string;
    seoDescription?: string;
    seoTag?: string;
    createdFrom?: string;
    createdTo?: string;
    publishedFrom?: string;
    publishedTo?: string;
    page?: number;
    limit?: number;
}
