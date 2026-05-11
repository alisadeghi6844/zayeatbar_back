import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { BlogCategory, BlogPost } from './entities';
import { User } from '../users/entities/user.entity';
import { StoredFile } from '../files/entities';
import {
  applyAllowedQuerySort,
  type QuerySortAllowedColumn,
} from '../../common/utils/query-sort.util';
import {
  BlogCategoriesQueryDto,
  BlogPostsQueryDto,
  CreateBlogCategoryDto,
  CreateBlogPostDto,
  UpdateBlogCategoryDto,
  UpdateBlogPostDto,
} from './dto';
import { BlogPostStatus } from '../../common/enums';
import { slugify } from '../../common/utils/slug.util';

const CATEGORY_SORTABLE_COLUMNS: Record<string, QuerySortAllowedColumn> = {
  createdAt: { expression: 'category.createdAt' },
  updatedAt: { expression: 'category.updatedAt' },
  name: { expression: 'category.name' },
  slug: { expression: 'category.slug' },
  isActive: { expression: 'category.isActive' },
};

const POST_SORTABLE_COLUMNS: Record<string, QuerySortAllowedColumn> = {
  createdAt: { expression: 'post.createdAt' },
  updatedAt: { expression: 'post.updatedAt' },
  publishedAt: { expression: 'post.publishedAt', nulls: 'NULLS LAST' },
  title: { expression: 'post.title' },
  slug: { expression: 'post.slug' },
  status: { expression: 'post.status' },
  isFeatured: { expression: 'post.isFeatured' },
};

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(BlogCategory)
    private readonly blogCategoryRepository: Repository<BlogCategory>,
    @InjectRepository(BlogPost)
    private readonly blogPostRepository: Repository<BlogPost>,
  ) {}

  async createCategory(dto: CreateBlogCategoryDto): Promise<BlogCategory> {
    const slug = await this.generateUniqueCategorySlug(dto.slug ?? dto.name);
    if (dto.parentId) {
      await this.assertCategoryExists(dto.parentId);
    }
    const category = this.blogCategoryRepository.create({
      ...dto,
      slug,
      isActive: dto.isActive ?? true,
      seoTags: this.normalizeTags(dto.seoTags),
    });
    const saved = await this.blogCategoryRepository.save(category);
    return this.findCategoryById(saved.id);
  }

  async findAdminCategories(query: BlogCategoriesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.blogCategoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.parent', 'parent');

    if (query.name) qb.andWhere('category.name ILIKE :name', { name: `%${query.name}%` });
    if (query.slug) qb.andWhere('category.slug ILIKE :slug', { slug: `%${query.slug}%` });
    if (query.isActive !== undefined) {
      qb.andWhere('category.isActive = :isActive', { isActive: query.isActive });
    }
    if (query.parentId) qb.andWhere('category.parentId = :parentId', { parentId: query.parentId });
    if (query.seoTitle) {
      qb.andWhere('COALESCE(category.seoTitle, \'\') ILIKE :seoTitle', {
        seoTitle: `%${query.seoTitle}%`,
      });
    }
    if (query.seoDescription) {
      qb.andWhere('COALESCE(category.seoDescription, \'\') ILIKE :seoDescription', {
        seoDescription: `%${query.seoDescription}%`,
      });
    }
    if (query.seoTag) {
      qb.andWhere("category.seoTags::text ILIKE :seoTag", { seoTag: `%${query.seoTag}%` });
    }

    applyAllowedQuerySort(qb, {
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      allowedColumns: CATEGORY_SORTABLE_COLUMNS,
      defaultSort: [
        { expression: 'category.createdAt', order: 'DESC' },
        { expression: 'category.id', order: 'ASC' },
      ],
    });

    qb.skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, page, limit, total);
  }

  async findPublicCategories(query: BlogCategoriesQueryDto) {
    return this.findAdminCategories({ ...query, isActive: true });
  }

  async findCategoryById(id: string): Promise<BlogCategory> {
    const item = await this.blogCategoryRepository.findOne({
      where: { id },
      relations: ['parent'],
    });
    if (!item) throw new NotFoundException('Blog category not found');
    return item;
  }

  async updateCategory(id: string, dto: UpdateBlogCategoryDto): Promise<BlogCategory> {
    const category = await this.findCategoryById(id);
    if (dto.slug && dto.slug !== category.slug) {
      await this.ensureUniqueCategorySlug(dto.slug, id);
    }
    if (dto.parentId !== undefined) {
      if (dto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }
      if (dto.parentId) {
        await this.assertCategoryExists(dto.parentId);
      }
    }
    Object.assign(category, {
      ...dto,
      seoTags: dto.seoTags === undefined ? category.seoTags : this.normalizeTags(dto.seoTags),
    });
    await this.blogCategoryRepository.save(category);
    return this.findCategoryById(id);
  }

  async removeCategory(id: string): Promise<void> {
    const category = await this.findCategoryById(id);
    const childCount = await this.blogCategoryRepository.count({ where: { parentId: id } });
    if (childCount) {
      throw new BadRequestException('Cannot delete category with children');
    }
    const postCount = await this.blogPostRepository.count({ where: { categoryId: id } });
    if (postCount) {
      throw new BadRequestException('Cannot delete category with posts');
    }
    await this.blogCategoryRepository.remove(category);
  }

  async createPost(dto: CreateBlogPostDto, adminId?: string): Promise<BlogPost> {
    await this.assertCategoryExists(dto.categoryId, true);
    const slug = await this.generateUniquePostSlug(dto.slug ?? dto.title);
    const normalizedStatus = dto.status ?? BlogPostStatus.DRAFT;
    const post = this.blogPostRepository.create({
      ...dto,
      slug,
      status: normalizedStatus,
      seoTags: this.normalizeTags(dto.seoTags),
      publishedAt: normalizedStatus === BlogPostStatus.PUBLISHED ? new Date() : null,
      authorAdminId: adminId ?? null,
    });
    const saved = await this.blogPostRepository.save(post);
    return this.findPostById(saved.id);
  }

  async findAdminPosts(query: BlogPostsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.basePostQuery();
    this.applyPostFilters(qb, query, false);
    this.applyPostSort(qb, query);
    qb.skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, page, limit, total);
  }

  async findPublicPosts(query: BlogPostsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.basePostQuery();
    qb.andWhere('post.status = :published', { published: BlogPostStatus.PUBLISHED })
      .andWhere('post.publishedAt IS NOT NULL')
      .andWhere('category.isActive = :active', { active: true });
    this.applyPostFilters(qb, query, true);
    this.applyPostSort(qb, query);
    qb.skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, page, limit, total);
  }

  async findPostById(id: string): Promise<BlogPost> {
    const post = await this.blogPostRepository.findOne({
      where: { id },
      relations: ['category', 'coverImageFile', 'authorAdmin'],
    });
    if (!post) throw new NotFoundException('Blog post not found');
    return post;
  }

  async findPublicPostBySlug(slug: string): Promise<BlogPost> {
    const post = await this.blogPostRepository.findOne({
      where: { slug, status: BlogPostStatus.PUBLISHED },
      relations: ['category', 'coverImageFile'],
    });
    if (!post || !post.publishedAt || !post.category?.isActive) {
      throw new NotFoundException('Blog post not found');
    }
    return post;
  }

  async findPublicPostById(id: string): Promise<BlogPost> {
    const post = await this.blogPostRepository.findOne({
      where: { id, status: BlogPostStatus.PUBLISHED },
      relations: ['category', 'coverImageFile', 'authorAdmin', 'authorAdmin.avatarFile'],
    });
    if (!post || !post.publishedAt || !post.category?.isActive) {
      throw new NotFoundException('Blog post not found');
    }
    this.attachPublicPostAuthorSummary(post);
    return post;
  }

  async findPublicRelatedPosts(id: string, query: BlogPostsQueryDto) {
    const current = await this.findPublicPostById(id);
    const relatedCategoryId = current.categoryId;
    const relatedTags = (current.seoTags ?? []).filter((item) => typeof item === 'string');
    return this.findPublicPosts({
      ...query,
      excludeId: id,
      relatedCategoryId,
      relatedTags,
    });
  }

  async updatePost(id: string, dto: UpdateBlogPostDto, adminId?: string): Promise<BlogPost> {
    const post = await this.findPostById(id);
    if (dto.categoryId) {
      await this.assertCategoryExists(dto.categoryId, true);
    }
    if (dto.slug && dto.slug !== post.slug) {
      await this.ensureUniquePostSlug(dto.slug, id);
    }
    const nextStatus = dto.status ?? post.status;
    const patch: Partial<BlogPost> = {
      ...dto,
      authorAdminId: adminId ?? post.authorAdminId,
      seoTags: dto.seoTags === undefined ? post.seoTags : this.normalizeTags(dto.seoTags),
    };
    if (nextStatus === BlogPostStatus.PUBLISHED && !post.publishedAt) {
      patch.publishedAt = new Date();
    }
    if (nextStatus !== BlogPostStatus.PUBLISHED) {
      patch.publishedAt = null;
    }
    Object.assign(post, patch);
    await this.blogPostRepository.save(post);
    return this.findPostById(id);
  }

  async publishPost(id: string): Promise<BlogPost> {
    const post = await this.findPostById(id);
    post.status = BlogPostStatus.PUBLISHED;
    post.publishedAt = new Date();
    await this.blogPostRepository.save(post);
    return this.findPostById(id);
  }

  async unpublishPost(id: string): Promise<BlogPost> {
    const post = await this.findPostById(id);
    post.status = BlogPostStatus.DRAFT;
    post.publishedAt = null;
    await this.blogPostRepository.save(post);
    return this.findPostById(id);
  }

  async removePost(id: string): Promise<void> {
    const post = await this.findPostById(id);
    await this.blogPostRepository.remove(post);
  }

  private basePostQuery() {
    return this.blogPostRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.category', 'category')
      .leftJoinAndSelect('post.coverImageFile', 'coverImageFile')
      .leftJoinAndSelect('post.authorAdmin', 'authorAdmin');
  }

  private applyPostFilters(
    qb: SelectQueryBuilder<BlogPost>,
    query: BlogPostsQueryDto,
    isPublic: boolean,
  ): void {
    if (!isPublic && query.status) {
      qb.andWhere('post.status = :status', { status: query.status });
    }
    if (query.search) {
      qb.andWhere(
        '(post.title ILIKE :search OR COALESCE(post.subtitle, \'\') ILIKE :search OR post.content ILIKE :search OR COALESCE(post.excerpt, \'\') ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }
    if (query.title) qb.andWhere('post.title ILIKE :title', { title: `%${query.title}%` });
    if (query.subtitle) {
      qb.andWhere('COALESCE(post.subtitle, \'\') ILIKE :subtitle', {
        subtitle: `%${query.subtitle}%`,
      });
    }
    if (query.slug) qb.andWhere('post.slug ILIKE :slug', { slug: `%${query.slug}%` });
    if (query.categoryId) qb.andWhere('post.categoryId = :categoryId', { categoryId: query.categoryId });
    if (query.categorySlug) {
      qb.andWhere('category.slug ILIKE :categorySlug', {
        categorySlug: `%${query.categorySlug}%`,
      });
    }
    if (query.excludeId) {
      qb.andWhere('post.id != :excludeId', { excludeId: query.excludeId });
    }
    if (query.relatedCategoryId || query.relatedTags?.length) {
      const relatedTags = (query.relatedTags ?? [])
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
      qb.andWhere(
        new Brackets((relatedQb) => {
          if (query.relatedCategoryId) {
            relatedQb.where('post.categoryId = :relatedCategoryId', {
              relatedCategoryId: query.relatedCategoryId,
            });
          }
          if (relatedTags.length) {
            const hasCategoryPredicate = !!query.relatedCategoryId;
            const method = hasCategoryPredicate ? 'orWhere' : 'where';
            relatedQb[method](
              `EXISTS (
                SELECT 1
                FROM jsonb_array_elements_text(COALESCE(post."seoTags", '[]'::jsonb)) AS tag
                WHERE LOWER(tag) IN (:...relatedTags)
              )`,
              { relatedTags },
            );
          }
        }),
      );
    }
    if (query.isFeatured !== undefined) {
      qb.andWhere('post.isFeatured = :isFeatured', { isFeatured: query.isFeatured });
    }
    if (query.seoTitle) {
      qb.andWhere('COALESCE(post.seoTitle, \'\') ILIKE :seoTitle', { seoTitle: `%${query.seoTitle}%` });
    }
    if (query.seoDescription) {
      qb.andWhere('COALESCE(post.seoDescription, \'\') ILIKE :seoDescription', {
        seoDescription: `%${query.seoDescription}%`,
      });
    }
    if (query.seoTag) {
      qb.andWhere('post.seoTags::text ILIKE :seoTag', { seoTag: `%${query.seoTag}%` });
    }
    if (query.createdFrom) {
      qb.andWhere('post.createdAt >= :createdFrom', { createdFrom: new Date(query.createdFrom) });
    }
    if (query.createdTo) {
      qb.andWhere('post.createdAt <= :createdTo', { createdTo: new Date(query.createdTo) });
    }
    if (query.publishedFrom) {
      qb.andWhere('post.publishedAt IS NOT NULL').andWhere('post.publishedAt >= :publishedFrom', {
        publishedFrom: new Date(query.publishedFrom),
      });
    }
    if (query.publishedTo) {
      qb.andWhere('post.publishedAt IS NOT NULL').andWhere('post.publishedAt <= :publishedTo', {
        publishedTo: new Date(query.publishedTo),
      });
    }
  }

  private applyPostSort(qb: SelectQueryBuilder<BlogPost>, query: BlogPostsQueryDto): void {
    applyAllowedQuerySort(qb, {
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      allowedColumns: POST_SORTABLE_COLUMNS,
      defaultSort: [
        { expression: 'post.publishedAt', order: 'DESC', nulls: 'NULLS LAST' },
        { expression: 'post.createdAt', order: 'DESC' },
        { expression: 'post.id', order: 'ASC' },
      ],
    });
  }

  private async ensureUniqueCategorySlug(slug: string, excludeId?: string): Promise<void> {
    const existing = await this.blogCategoryRepository.findOne({ where: { slug } });
    if (existing && existing.id !== excludeId) {
      throw new BadRequestException('Category slug already exists');
    }
  }

  private async ensureUniquePostSlug(slug: string, excludeId?: string): Promise<void> {
    const existing = await this.blogPostRepository.findOne({ where: { slug } });
    if (existing && existing.id !== excludeId) {
      throw new BadRequestException('Post slug already exists');
    }
  }

  private async generateUniqueCategorySlug(source: string): Promise<string> {
    const base = slugify(source) || `category-${Date.now()}`;
    let candidate = base;
    let i = 2;
    while (await this.blogCategoryRepository.findOne({ where: { slug: candidate } })) {
      candidate = `${base}-${i++}`;
    }
    return candidate;
  }

  private async generateUniquePostSlug(source: string): Promise<string> {
    const base = slugify(source) || `post-${Date.now()}`;
    let candidate = base;
    let i = 2;
    while (await this.blogPostRepository.findOne({ where: { slug: candidate } })) {
      candidate = `${base}-${i++}`;
    }
    return candidate;
  }

  private async assertCategoryExists(id: string, onlyActive = false): Promise<void> {
    const category = await this.blogCategoryRepository.findOne({ where: { id } });
    if (!category) throw new BadRequestException('Blog category not found');
    if (onlyActive && !category.isActive) {
      throw new BadRequestException('Blog category is inactive');
    }
  }

  private normalizeTags(tags?: string[] | null): string[] | null {
    if (!tags) return null;
    const cleaned = tags.map((item) => item.trim()).filter(Boolean);
    return cleaned.length ? Array.from(new Set(cleaned)) : null;
  }

  /**
   * Public single-post author payload (safe subset only).
   */
  private attachPublicPostAuthorSummary(post: BlogPost): void {
    const author = post.authorAdmin as (User & { avatarFile?: StoredFile | null }) | undefined;
    if (!author) {
      (post as any).author = null;
      Reflect.deleteProperty(post as object, 'authorAdmin');
      return;
    }
    const avatarPath = author.avatarFile?.publicPath?.trim()
      ? author.avatarFile.publicPath.trim()
      : null;
    (post as any).author = {
      id: author.id,
      firstName: author.firstName ?? null,
      lastName: author.lastName ?? null,
      avatarPath,
    };
    Reflect.deleteProperty(post as object, 'authorAdmin');
  }

  private paginate<T>(data: T[], page: number, limit: number, total: number) {
    const totalPages = Math.ceil(total / limit) || 1;
    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }
}
