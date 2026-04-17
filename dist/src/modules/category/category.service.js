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
exports.CategoryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("./entities/category.entity");
let CategoryService = class CategoryService {
    categoryRepository;
    constructor(categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    async create(dto) {
        if (dto.parentId) {
            const parent = await this.categoryRepository.findOne({
                where: { id: dto.parentId },
            });
            if (!parent) {
                throw new common_1.NotFoundException(`Parent category not found`);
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
    async findAllPublic() {
        const rows = await this.categoryRepository.find({
            where: { isActive: true, parentId: (0, typeorm_2.IsNull)() },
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
    async findAllAdmin(query = {}) {
        const rows = await this.categoryRepository.find({
            where: { parentId: (0, typeorm_2.IsNull)() },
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Category not found');
        }
        return this.withImagePath(category);
    }
    async update(id, dto) {
        const category = await this.findOne(id);
        if (dto.parentId !== undefined) {
            if (dto.parentId === id) {
                throw new common_1.BadRequestException('Category cannot be its own parent');
            }
            if (dto.parentId) {
                const parent = await this.categoryRepository.findOne({
                    where: { id: dto.parentId },
                });
                if (!parent) {
                    throw new common_1.NotFoundException('Parent category not found');
                }
            }
        }
        Object.assign(category, dto);
        await this.categoryRepository.save(category);
        return this.findOne(id);
    }
    async remove(id) {
        const category = await this.categoryRepository.findOne({
            where: { id },
            relations: ['children'],
        });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        if (category.children?.length > 0) {
            throw new common_1.BadRequestException('Cannot delete a category that has sub-categories. Remove children first.');
        }
        await this.categoryRepository.remove(category);
    }
    withImagePath(category, parentName) {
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
        };
        delete mapped.imageFile;
        delete mapped.imageFileId;
        return mapped;
    }
    filterCategoryTree(categories, query) {
        const trimmedName = query.name?.trim().toLocaleLowerCase();
        const hasNameFilter = Boolean(trimmedName);
        const hasStatusFilter = typeof query.isActive === 'boolean';
        if (!hasNameFilter && !hasStatusFilter) {
            return categories;
        }
        const matchesNode = (node) => {
            const nameMatches = hasNameFilter
                ? node.name.toLocaleLowerCase().includes(trimmedName)
                : true;
            const statusMatches = hasStatusFilter ? node.isActive === query.isActive : true;
            return nameMatches && statusMatches;
        };
        const filterNode = (node) => {
            const filteredChildren = Array.isArray(node.children)
                ? node.children
                    .map((child) => filterNode(child))
                    .filter((child) => child !== null)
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
            .filter((category) => category !== null);
    }
};
exports.CategoryService = CategoryService;
exports.CategoryService = CategoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CategoryService);
//# sourceMappingURL=category.service.js.map