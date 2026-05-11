import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { BlogPostStatus } from '../../../common/enums';
import { BlogCategory } from './blog-category.entity';
import { StoredFile } from '../../files/entities';
import { User } from '../../users/entities/user.entity';

@Entity('blog_posts')
@Index(['slug'], { unique: true })
@Index(['status', 'publishedAt'])
@Index(['categoryId'])
@Index(['isFeatured'])
export class BlogPost extends UuidBaseEntity {
  @Column({ type: 'varchar', length: 220 })
  title: string;

  @Column({ type: 'varchar', length: 220, nullable: true })
  subtitle?: string | null;

  @Column({ type: 'varchar', length: 260, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  excerpt?: string | null;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => BlogCategory, (category) => category.posts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoryId' })
  category: BlogCategory;

  @Column({ type: 'enum', enum: BlogPostStatus, default: BlogPostStatus.DRAFT })
  status: BlogPostStatus;

  @Column({ type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'uuid', nullable: true })
  coverImageFileId?: string | null;

  @ManyToOne(() => StoredFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'coverImageFileId' })
  coverImageFile?: StoredFile | null;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt?: Date | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  seoTitle?: string | null;

  @Column({ type: 'varchar', length: 320, nullable: true })
  seoDescription?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  seoTags?: string[] | null;

  @Column({ type: 'uuid', nullable: true })
  authorAdminId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'authorAdminId' })
  authorAdmin?: User | null;
}
