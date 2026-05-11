import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryFilterQueryDto } from './dto/category-filter-query.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    if (dto.parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException(`Parent category not found`);
      }
    }

    const category = this.categoryRepository.create({
      name: dto.name,
      imageFileId: dto.imageFileId ?? null,
      isActive: dto.isActive ?? true,
      showOnHomePage: dto.showOnHomePage ?? false,
      parentId: dto.parentId ?? null,
    });

    const saved = await this.categoryRepository.save(category);
    return this.findOne(saved.id);
  }

  async findAllPublic(options?: { showOnHomePage?: boolean }): Promise<Category[]> {
    // Build full tree in-memory so depth is unlimited (relations depth is fixed).
    const rows = await this.categoryRepository.find({
      where: { isActive: true },
      relations: ['imageFile'],
      order: { name: 'ASC' },
    });

    const byId = new Map<string, Category>();
    for (const row of rows) {
      const imagePath = row.imageFile?.publicPath?.trim()
        ? row.imageFile.publicPath.trim()
        : null;
      const mapped = {
        ...row,
        imagePath,
        parentName: null,
        parent: undefined,
        children: [],
      } as Category;

      delete (mapped as Category & { imageFile?: unknown }).imageFile;
      delete (mapped as Category & { imageFileId?: unknown }).imageFileId;
      byId.set(mapped.id, mapped);
    }

    const roots: Category[] = [];
    for (const node of byId.values()) {
      if (!node.parentId) {
        roots.push(node);
        continue;
      }
      const parent = byId.get(node.parentId);
      if (!parent) {
        // Orphaned node (parent missing / inactive) — treat as root.
        node.parentId = null;
        roots.push(node);
        continue;
      }
      node.parentName = parent.name;
      parent.children.push(node);
    }

    const sortTree = (nodes: Category[]) => {
      nodes.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
      for (const n of nodes) {
        if (Array.isArray(n.children) && n.children.length > 0) {
          sortTree(n.children);
        }
      }
    };
    sortTree(roots);

    if (options?.showOnHomePage === true) {
      const filterNode = (node: Category): Category | null => {
        const filteredChildren = Array.isArray(node.children)
          ? node.children
              .map((child) => filterNode(child))
              .filter((child): child is Category => child !== null)
          : [];

        const matches = node.showOnHomePage === true || filteredChildren.length > 0;
        if (!matches) return null;

        return {
          ...node,
          children: filteredChildren,
        };
      };

      return roots
        .map((root) => filterNode(root))
        .filter((root): root is Category => root !== null);
    }

    return roots;
  }

  async findAllAdmin(query: CategoryFilterQueryDto = {}): Promise<Category[]> {
    const rows = await this.categoryRepository.find({
      where: { parentId: IsNull() },
      relations: [
        'imageFile',
        'children',
        'children.imageFile',
        'children.children',
        'children.children.imageFile',
      ],
      order: { name: 'ASC' },
    });
    const mappedRows = rows.map((row) => this.withImagePath(row));
    return this.filterCategoryTree(mappedRows, query);
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: [
        'imageFile',
        'parent',
        'parent.imageFile',
        'children',
        'children.imageFile',
        'children.children',
        'children.children.imageFile',
        'attributes',
        'attributes.options',
      ],
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return this.withImagePath(category);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    if (dto.parentId !== undefined) {
      if (dto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }
      if (dto.parentId) {
        const parent = await this.categoryRepository.findOne({
          where: { id: dto.parentId },
        });
        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }
      }
    }

    Object.assign(category, dto);
    await this.categoryRepository.save(category);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children'],
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (category.children?.length > 0) {
      throw new BadRequestException(
        'Cannot delete a category that has sub-categories. Remove children first.',
      );
    }
    await this.categoryRepository.remove(category);
  }

  async setHomepageVisibility(id: string, showOnHomePage: boolean): Promise<Category> {
    const category = await this.findOne(id);
    category.showOnHomePage = showOnHomePage;
    await this.categoryRepository.save(category);
    return this.findOne(id);
  }

  private withImagePath(category: Category, parentName?: string | null): Category {
    const resolvedParentName = category.parent?.name ?? parentName ?? null;
    const nextChildren = Array.isArray(category.children)
      ? category.children.map((child) => this.withImagePath(child, category.name))
      : [];
    const parent = category.parent ? this.withImagePath(category.parent) : undefined;
    const imagePath = category.imageFile?.publicPath?.trim()
      ? category.imageFile.publicPath.trim()
      : null;
    const mapped = {
      ...category,
      imagePath,
      parentName: resolvedParentName,
      parent,
      children: nextChildren,
    } as Category;
    delete (mapped as Category & { imageFile?: unknown }).imageFile;
    delete (mapped as Category & { imageFileId?: unknown }).imageFileId;
    return mapped;
  }

  private filterCategoryTree(
    categories: Category[],
    query: CategoryFilterQueryDto,
  ): Category[] {
    const trimmedName = query.name?.trim().toLocaleLowerCase();
    const hasNameFilter = Boolean(trimmedName);
    const hasStatusFilter = typeof query.isActive === 'boolean';

    if (!hasNameFilter && !hasStatusFilter) {
      return categories;
    }

    const matchesNode = (node: Category): boolean => {
      const nameMatches = hasNameFilter
        ? node.name.toLocaleLowerCase().includes(trimmedName as string)
        : true;
      const statusMatches = hasStatusFilter ? node.isActive === query.isActive : true;
      return nameMatches && statusMatches;
    };

    const filterNode = (node: Category): Category | null => {
      const filteredChildren = Array.isArray(node.children)
        ? node.children
            .map((child) => filterNode(child))
            .filter((child): child is Category => child !== null)
        : [];
      if (!matchesNode(node) && filteredChildren.length === 0) {
        return null;
      }
      return {
        ...node,
        children: filteredChildren,
      };
    };

    return categories
      .map((category) => filterNode(category))
      .filter((category): category is Category => category !== null);
  }

  async getAllDescendantIds(categoryId: string): Promise<string[]> {
    const descendants: string[] = [];
    const queue: string[] = [categoryId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = await this.categoryRepository.find({
        where: { parentId: currentId },
        select: ['id'],
      });
      for (const child of children) {
        descendants.push(child.id);
        queue.push(child.id);
      }
    }

    return descendants;
  }

  async expandParentIdsToDescendants(parentIds: string[]): Promise<string[]> {
    const allIds = new Set<string>();

    for (const parentId of parentIds) {
      allIds.add(parentId);
      const descendants = await this.getAllDescendantIds(parentId);
      for (const descId of descendants) {
        allIds.add(descId);
      }
    }

    return Array.from(allIds);
  }

  /**
   * همان دسته، تمام والدها تا ریشه، و تمام زیردسته‌ها (کل زیردرخت).
   * برای آگهی‌های مرتبط در همان شاخهٔ درخت دسته‌بندی.
   */
  async getSelfAncestorsAndDescendantsIds(categoryId: string): Promise<string[]> {
    const cid = categoryId?.trim();
    if (!cid) return [];

    const rows = await this.categoryRepository.find({
      select: ['id', 'parentId'],
    });

    const parentById = new Map<string, string | null>();
    const childrenByParent = new Map<string, string[]>();
    for (const row of rows) {
      parentById.set(row.id, row.parentId ?? null);
      const p = row.parentId ?? null;
      if (p) {
        if (!childrenByParent.has(p)) childrenByParent.set(p, []);
        childrenByParent.get(p)!.push(row.id);
      }
    }

    if (!parentById.has(cid)) {
      return [cid];
    }

    const ids = new Set<string>();
    ids.add(cid);

    let walker: string | null = parentById.get(cid) ?? null;
    while (walker) {
      ids.add(walker);
      walker = parentById.get(walker) ?? null;
    }

    const stack = [cid];
    while (stack.length) {
      const id = stack.pop()!;
      for (const childId of childrenByParent.get(id) ?? []) {
        if (!ids.has(childId)) {
          ids.add(childId);
          stack.push(childId);
        }
      }
    }

    return Array.from(ids);
  }

  async areValidParentCategories(categoryIds: string[]): Promise<boolean> {
    if (categoryIds.length === 0) return true;

    const categories = await this.categoryRepository.find({
      where: { id: require('typeorm').In(categoryIds) },
      select: ['id', 'parentId'],
    });

    if (categories.length !== categoryIds.length) {
      return false;
    }

    return categories.every((cat) => cat.parentId === null);
  }
}
