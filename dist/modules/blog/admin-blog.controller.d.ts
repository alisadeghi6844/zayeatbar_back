import type { Request } from 'express';
import { BlogService } from './blog.service';
import { BlogCategoriesQueryDto, BlogPostsQueryDto, CreateBlogCategoryDto, CreateBlogPostDto, UpdateBlogCategoryDto, UpdateBlogPostDto } from './dto';
import { FilesService } from '../files/files.service';
export declare class AdminBlogController {
    private readonly blogService;
    private readonly filesService;
    constructor(blogService: BlogService, filesService: FilesService);
    createCategory(dto: CreateBlogCategoryDto): Promise<import("./entities").BlogCategory>;
    listCategories(query: BlogCategoriesQueryDto): Promise<{
        data: import("./entities").BlogCategory[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    getCategory(id: string): Promise<import("./entities").BlogCategory>;
    updateCategory(id: string, dto: UpdateBlogCategoryDto): Promise<import("./entities").BlogCategory>;
    deleteCategory(id: string): Promise<{
        success: boolean;
    }>;
    createPost(req: Request, dto: CreateBlogPostDto, coverImage?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<import("./entities").BlogPost>;
    listPosts(query: BlogPostsQueryDto): Promise<{
        data: import("./entities").BlogPost[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    getPost(id: string): Promise<import("./entities").BlogPost>;
    updatePost(req: Request, id: string, dto: UpdateBlogPostDto, coverImage?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<import("./entities").BlogPost>;
    publish(id: string): Promise<import("./entities").BlogPost>;
    unpublish(id: string): Promise<import("./entities").BlogPost>;
    deletePost(id: string): Promise<{
        success: boolean;
    }>;
}
