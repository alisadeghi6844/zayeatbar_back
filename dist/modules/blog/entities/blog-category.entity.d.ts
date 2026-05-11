import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { BlogPost } from './blog-post.entity';
export declare class BlogCategory extends UuidBaseEntity {
    name: string;
    slug: string;
    description?: string | null;
    isActive: boolean;
    seoTitle?: string | null;
    seoDescription?: string | null;
    seoTags?: string[] | null;
    parentId?: string | null;
    parent?: BlogCategory | null;
    children: BlogCategory[];
    posts: BlogPost[];
}
