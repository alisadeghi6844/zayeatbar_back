import { BlogPostStatus } from '../../../common/enums';
export declare class CreateBlogPostDto {
    title: string;
    subtitle?: string;
    slug?: string;
    excerpt?: string;
    content: string;
    categoryId: string;
    status?: BlogPostStatus;
    isFeatured?: boolean;
    coverImageFileId?: string;
    seoTitle?: string;
    seoDescription?: string;
    seoTags?: string[];
    coverImage?: unknown;
}
