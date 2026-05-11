import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { BlogPost } from './blog-post.entity';

@Entity('blog_categories')
@Index(['slug'], { unique: true })
@Index(['isActive'])
@Index(['parentId'])
export class BlogCategory extends UuidBaseEntity {
  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ type: 'varchar', length: 220, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'varchar', length: 180, nullable: true })
  seoTitle?: string | null;

  @Column({ type: 'varchar', length: 320, nullable: true })
  seoDescription?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  seoTags?: string[] | null;

  @Column({ type: 'uuid', nullable: true })
  parentId?: string | null;

  @ManyToOne(() => BlogCategory, (item) => item.children, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'parentId' })
  parent?: BlogCategory | null;

  @OneToMany(() => BlogCategory, (item) => item.parent)
  children: BlogCategory[];

  @OneToMany(() => BlogPost, (post) => post.category)
  posts: BlogPost[];
}
