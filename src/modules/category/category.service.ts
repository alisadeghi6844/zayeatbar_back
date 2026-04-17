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
      parentId: dto.parentId ?? null,
    });

    const saved = await this.categoryRepository.save(category);
    return this.findOne(saved.id);
  }

  async findAllPublic(): Promise<Category[]> {
    const rows = await this.categoryRepository.find({
      where: { isActive: true, parentId: IsNull() },
      relations: [
        'imageFile',
        'children',
        'children.imageFile',
        'children.children',
        'children.children.imageFile',
      ],
      order: { name: 'ASC' },
    });
    return rows.map((row) => this.withImagePath(row));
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
        'children',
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

  private withImagePath(category: Category, parentName?: string | null): Category {
    const resolvedParentName = category.parent?.name ?? parentName ?? null;
    const nextChildren = Array.isArray(category.children)
      ? category.children.map((child) => this.withImagePath(child, category.name))
      : [];
    const parent = category.parent ? this.withImagePath(category.parent) : undefined;
    const mapped = {
      ...category,
      imagePath: category.imageFile?.publicPath ?? undefined,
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
}
