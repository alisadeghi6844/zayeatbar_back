import { Repository } from 'typeorm';
import { BlogCategory, BlogPost } from './entities';
import { BlogCategoriesQueryDto, BlogPostsQueryDto, CreateBlogCategoryDto, CreateBlogPostDto, UpdateBlogCategoryDto, UpdateBlogPostDto } from './dto';
export declare class BlogService {
    private readonly blogCategoryRepository;
    private readonly blogPostRepository;
    constructor(blogCategoryRepository: Repository<BlogCategory>, blogPostRepository: Repository<BlogPost>);
    createCategory(dto: CreateBlogCategoryDto): Promise<BlogCategory>;
    findAdminCategories(query: BlogCategoriesQueryDto): Promise<{
        data: BlogCategory[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findPublicCategories(query: BlogCategoriesQueryDto): Promise<{
        data: BlogCategory[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findCategoryById(id: string): Promise<BlogCategory>;
    updateCategory(id: string, dto: UpdateBlogCategoryDto): Promise<BlogCategory>;
    removeCategory(id: string): Promise<void>;
    createPost(dto: CreateBlogPostDto, adminId?: string): Promise<BlogPost>;
    findAdminPosts(query: BlogPostsQueryDto): Promise<{
        data: BlogPost[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findPublicPosts(query: BlogPostsQueryDto): Promise<{
        data: BlogPost[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findPostById(id: string): Promise<BlogPost>;
    findPublicPostBySlug(slug: string): Promise<BlogPost>;
    findPublicPostById(id: string): Promise<BlogPost>;
    findPublicRelatedPosts(id: string, query: BlogPostsQueryDto): Promise<{
        data: BlogPost[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    updatePost(id: string, dto: UpdateBlogPostDto, adminId?: string): Promise<BlogPost>;
    publishPost(id: string): Promise<BlogPost>;
    unpublishPost(id: string): Promise<BlogPost>;
    removePost(id: string): Promise<void>;
    private basePostQuery;
    private applyPostFilters;
    private applyPostSort;
    private ensureUniqueCategorySlug;
    private ensureUniquePostSlug;
    private generateUniqueCategorySlug;
    private generateUniquePostSlug;
    private assertCategoryExists;
    private normalizeTags;
    private attachPublicPostAuthorSummary;
    private paginate;
}
