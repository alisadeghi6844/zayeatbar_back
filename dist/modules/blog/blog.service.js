"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("./entities");
const query_sort_util_1 = require("../../common/utils/query-sort.util");
const enums_1 = require("../../common/enums");
const slug_util_1 = require("../../common/utils/slug.util");
const CATEGORY_SORTABLE_COLUMNS = {
    createdAt: { expression: 'category.createdAt' },
    updatedAt: { expression: 'category.updatedAt' },
    name: { expression: 'category.name' },
    slug: { expression: 'category.slug' },
    isActive: { expression: 'category.isActive' },
};
const POST_SORTABLE_COLUMNS = {
    createdAt: { expression: 'post.createdAt' },
    updatedAt: { expression: 'post.updatedAt' },
    publishedAt: { expression: 'post.publishedAt', nulls: 'NULLS LAST' },
    title: { expression: 'post.title' },
    slug: { expression: 'post.slug' },
    status: { expression: 'post.status' },
    isFeatured: { expression: 'post.isFeatured' },
};
let BlogService = class BlogService {
    constructor(blogCategoryRepository, blogPostRepository) {
        this.blogCategoryRepository = blogCategoryRepository;
        this.blogPostRepository = blogPostRepository;
    }
    async createCategory(dto) {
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
    async findAdminCategories(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.blogCategoryRepository
            .createQueryBuilder('category')
            .leftJoinAndSelect('category.parent', 'parent');
        if (query.name)
            qb.andWhere('category.name ILIKE :name', { name: `%${query.name}%` });
        if (query.slug)
            qb.andWhere('category.slug ILIKE :slug', { slug: `%${query.slug}%` });
        if (query.isActive !== undefined) {
            qb.andWhere('category.isActive = :isActive', { isActive: query.isActive });
        }
        if (query.parentId)
            qb.andWhere('category.parentId = :parentId', { parentId: query.parentId });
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
        (0, query_sort_util_1.applyAllowedQuerySort)(qb, {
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
    async findPublicCategories(query) {
        return this.findAdminCategories({ ...query, isActive: true });
    }
    async findCategoryById(id) {
        const item = await this.blogCategoryRepository.findOne({
            where: { id },
            relations: ['parent'],
        });
        if (!item)
            throw new common_1.NotFoundException('Blog category not found');
        return item;
    }
    async updateCategory(id, dto) {
        const category = await this.findCategoryById(id);
        if (dto.slug && dto.slug !== category.slug) {
            await this.ensureUniqueCategorySlug(dto.slug, id);
        }
        if (dto.parentId !== undefined) {
            if (dto.parentId === id) {
                throw new common_1.BadRequestException('Category cannot be its own parent');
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
    async removeCategory(id) {
        const category = await this.findCategoryById(id);
        const childCount = await this.blogCategoryRepository.count({ where: { parentId: id } });
        if (childCount) {
            throw new common_1.BadRequestException('Cannot delete category with children');
        }
        const postCount = await this.blogPostRepository.count({ where: { categoryId: id } });
        if (postCount) {
            throw new common_1.BadRequestException('Cannot delete category with posts');
        }
        await this.blogCategoryRepository.remove(category);
    }
    async createPost(dto, adminId) {
        await this.assertCategoryExists(dto.categoryId, true);
        const slug = await this.generateUniquePostSlug(dto.slug ?? dto.title);
        const normalizedStatus = dto.status ?? enums_1.BlogPostStatus.DRAFT;
        const post = this.blogPostRepository.create({
            ...dto,
            slug,
            status: normalizedStatus,
            seoTags: this.normalizeTags(dto.seoTags),
            publishedAt: normalizedStatus === enums_1.BlogPostStatus.PUBLISHED ? new Date() : null,
            authorAdminId: adminId ?? null,
        });
        const saved = await this.blogPostRepository.save(post);
        return this.findPostById(saved.id);
    }
    async findAdminPosts(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.basePostQuery();
        this.applyPostFilters(qb, query, false);
        this.applyPostSort(qb, query);
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return this.paginate(data, page, limit, total);
    }
    async findPublicPosts(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.basePostQuery();
        qb.andWhere('post.status = :published', { published: enums_1.BlogPostStatus.PUBLISHED })
            .andWhere('post.publishedAt IS NOT NULL')
            .andWhere('category.isActive = :active', { active: true });
        this.applyPostFilters(qb, query, true);
        this.applyPostSort(qb, query);
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return this.paginate(data, page, limit, total);
    }
    async findPostById(id) {
        const post = await this.blogPostRepository.findOne({
            where: { id },
            relations: ['category', 'coverImageFile', 'authorAdmin'],
        });
        if (!post)
            throw new common_1.NotFoundException('Blog post not found');
        return post;
    }
    async findPublicPostBySlug(slug) {
        const post = await this.blogPostRepository.findOne({
            where: { slug, status: enums_1.BlogPostStatus.PUBLISHED },
            relations: ['category', 'coverImageFile'],
        });
        if (!post || !post.publishedAt || !post.category?.isActive) {
            throw new common_1.NotFoundException('Blog post not found');
        }
        return post;
    }
    async findPublicPostById(id) {
        const post = await this.blogPostRepository.findOne({
            where: { id, status: enums_1.BlogPostStatus.PUBLISHED },
            relations: ['category', 'coverImageFile', 'authorAdmin', 'authorAdmin.avatarFile'],
        });
        if (!post || !post.publishedAt || !post.category?.isActive) {
            throw new common_1.NotFoundException('Blog post not found');
        }
        this.attachPublicPostAuthorSummary(post);
        return post;
    }
    async findPublicRelatedPosts(id, query) {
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
    async updatePost(id, dto, adminId) {
        const post = await this.findPostById(id);
        if (dto.categoryId) {
            await this.assertCategoryExists(dto.categoryId, true);
        }
        if (dto.slug && dto.slug !== post.slug) {
            await this.ensureUniquePostSlug(dto.slug, id);
        }
        const nextStatus = dto.status ?? post.status;
        const patch = {
            ...dto,
            authorAdminId: adminId ?? post.authorAdminId,
            seoTags: dto.seoTags === undefined ? post.seoTags : this.normalizeTags(dto.seoTags),
        };
        if (nextStatus === enums_1.BlogPostStatus.PUBLISHED && !post.publishedAt) {
            patch.publishedAt = new Date();
        }
        if (nextStatus !== enums_1.BlogPostStatus.PUBLISHED) {
            patch.publishedAt = null;
        }
        Object.assign(post, patch);
        await this.blogPostRepository.save(post);
        return this.findPostById(id);
    }
    async publishPost(id) {
        const post = await this.findPostById(id);
        post.status = enums_1.BlogPostStatus.PUBLISHED;
        post.publishedAt = new Date();
        await this.blogPostRepository.save(post);
        return this.findPostById(id);
    }
    async unpublishPost(id) {
        const post = await this.findPostById(id);
        post.status = enums_1.BlogPostStatus.DRAFT;
        post.publishedAt = null;
        await this.blogPostRepository.save(post);
        return this.findPostById(id);
    }
    async removePost(id) {
        const post = await this.findPostById(id);
        await this.blogPostRepository.remove(post);
    }
    basePostQuery() {
        return this.blogPostRepository
            .createQueryBuilder('post')
            .leftJoinAndSelect('post.category', 'category')
            .leftJoinAndSelect('post.coverImageFile', 'coverImageFile')
            .leftJoinAndSelect('post.authorAdmin', 'authorAdmin');
    }
    applyPostFilters(qb, query, isPublic) {
        if (!isPublic && query.status) {
            qb.andWhere('post.status = :status', { status: query.status });
        }
        if (query.search) {
            qb.andWhere('(post.title ILIKE :search OR COALESCE(post.subtitle, \'\') ILIKE :search OR post.content ILIKE :search OR COALESCE(post.excerpt, \'\') ILIKE :search)', { search: `%${query.search}%` });
        }
        if (query.title)
            qb.andWhere('post.title ILIKE :title', { title: `%${query.title}%` });
        if (query.subtitle) {
            qb.andWhere('COALESCE(post.subtitle, \'\') ILIKE :subtitle', {
                subtitle: `%${query.subtitle}%`,
            });
        }
        if (query.slug)
            qb.andWhere('post.slug ILIKE :slug', { slug: `%${query.slug}%` });
        if (query.categoryId)
            qb.andWhere('post.categoryId = :categoryId', { categoryId: query.categoryId });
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
            qb.andWhere(new typeorm_2.Brackets((relatedQb) => {
                if (query.relatedCategoryId) {
                    relatedQb.where('post.categoryId = :relatedCategoryId', {
                        relatedCategoryId: query.relatedCategoryId,
                    });
                }
                if (relatedTags.length) {
                    const hasCategoryPredicate = !!query.relatedCategoryId;
                    const method = hasCategoryPredicate ? 'orWhere' : 'where';
                    relatedQb[method](`EXISTS (
                SELECT 1
                FROM jsonb_array_elements_text(COALESCE(post."seoTags", '[]'::jsonb)) AS tag
                WHERE LOWER(tag) IN (:...relatedTags)
              )`, { relatedTags });
                }
            }));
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
    applyPostSort(qb, query) {
        (0, query_sort_util_1.applyAllowedQuerySort)(qb, {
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
    async ensureUniqueCategorySlug(slug, excludeId) {
        const existing = await this.blogCategoryRepository.findOne({ where: { slug } });
        if (existing && existing.id !== excludeId) {
            throw new common_1.BadRequestException('Category slug already exists');
        }
    }
    async ensureUniquePostSlug(slug, excludeId) {
        const existing = await this.blogPostRepository.findOne({ where: { slug } });
        if (existing && existing.id !== excludeId) {
            throw new common_1.BadRequestException('Post slug already exists');
        }
    }
    async generateUniqueCategorySlug(source) {
        const base = (0, slug_util_1.slugify)(source) || `category-${Date.now()}`;
        let candidate = base;
        let i = 2;
        while (await this.blogCategoryRepository.findOne({ where: { slug: candidate } })) {
            candidate = `${base}-${i++}`;
        }
        return candidate;
    }
    async generateUniquePostSlug(source) {
        const base = (0, slug_util_1.slugify)(source) || `post-${Date.now()}`;
        let candidate = base;
        let i = 2;
        while (await this.blogPostRepository.findOne({ where: { slug: candidate } })) {
            candidate = `${base}-${i++}`;
        }
        return candidate;
    }
    async assertCategoryExists(id, onlyActive = false) {
        const category = await this.blogCategoryRepository.findOne({ where: { id } });
        if (!category)
            throw new common_1.BadRequestException('Blog category not found');
        if (onlyActive && !category.isActive) {
            throw new common_1.BadRequestException('Blog category is inactive');
        }
    }
    normalizeTags(tags) {
        if (!tags)
            return null;
        const cleaned = tags.map((item) => item.trim()).filter(Boolean);
        return cleaned.length ? Array.from(new Set(cleaned)) : null;
    }
    attachPublicPostAuthorSummary(post) {
        const author = post.authorAdmin;
        if (!author) {
            post.author = null;
            Reflect.deleteProperty(post, 'authorAdmin');
            return;
        }
        const avatarPath = author.avatarFile?.publicPath?.trim()
            ? author.avatarFile.publicPath.trim()
            : null;
        post.author = {
            id: author.id,
            firstName: author.firstName ?? null,
            lastName: author.lastName ?? null,
            avatarPath,
        };
        Reflect.deleteProperty(post, 'authorAdmin');
    }
    paginate(data, page, limit, total) {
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
};
exports.BlogService = BlogService;
exports.BlogService = BlogService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.BlogCategory)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.BlogPost)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], BlogService);
//# sourceMappingURL=blog.service.js.map