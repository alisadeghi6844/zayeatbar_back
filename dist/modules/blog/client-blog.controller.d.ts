import { BlogService } from './blog.service';
import { BlogCategoriesQueryDto, BlogPostsQueryDto } from './dto';
export declare class ClientBlogController {
    private readonly blogService;
    constructor(blogService: BlogService);
    categories(query: BlogCategoriesQueryDto): Promise<{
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
    posts(query: BlogPostsQueryDto): Promise<{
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
    postById(id: string): Promise<import("./entities").BlogPost>;
    relatedPosts(id: string, query: BlogPostsQueryDto): Promise<{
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
    categoryById(id: string): Promise<import("./entities").BlogCategory>;
}
