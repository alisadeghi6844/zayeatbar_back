import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { BlogPostStatus } from '../../../common/enums';
import { BlogCategory } from './blog-category.entity';
import { StoredFile } from '../../files/entities';
import { User } from '../../users/entities/user.entity';
export declare class BlogPost extends UuidBaseEntity {
    title: string;
    subtitle?: string | null;
    slug: string;
    excerpt?: string | null;
    content: string;
    categoryId: string;
    category: BlogCategory;
    status: BlogPostStatus;
    isFeatured: boolean;
    coverImageFileId?: string | null;
    coverImageFile?: StoredFile | null;
    publishedAt?: Date | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    seoTags?: string[] | null;
    authorAdminId?: string | null;
    authorAdmin?: User | null;
}
