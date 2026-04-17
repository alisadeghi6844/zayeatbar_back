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
exports.AttributeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_attribute_entity_1 = require("./entities/category-attribute.entity");
const attribute_option_entity_1 = require("./entities/attribute-option.entity");
const category_entity_1 = require("./entities/category.entity");
const enums_1 = require("../../common/enums");
let AttributeService = class AttributeService {
    attributeRepository;
    optionRepository;
    categoryRepository;
    dataSource;
    constructor(attributeRepository, optionRepository, categoryRepository, dataSource) {
        this.attributeRepository = attributeRepository;
        this.optionRepository = optionRepository;
        this.categoryRepository = categoryRepository;
        this.dataSource = dataSource;
    }
    async create(categoryId, dto) {
        return this.dataSource.transaction(async (manager) => {
            const category = await manager.findOne(category_entity_1.Category, {
                where: { id: categoryId },
            });
            if (!category) {
                throw new common_1.NotFoundException('Category not found');
            }
            const duplicate = await manager.findOne(category_attribute_entity_1.CategoryAttribute, {
                where: { categoryId, key: dto.key },
            });
            if (duplicate) {
                throw new common_1.ConflictException(`Attribute key "${dto.key}" already exists for this category`);
            }
            if (dto.type !== enums_1.AttributeType.SELECT && dto.options?.length) {
                throw new common_1.BadRequestException('Options are only allowed for SELECT type attributes');
            }
            const attribute = manager.create(category_attribute_entity_1.CategoryAttribute, {
                categoryId,
                name: dto.name,
                key: dto.key,
                type: dto.type,
                isRequired: dto.isRequired ?? false,
                isFilterable: dto.isFilterable ?? false,
                order: dto.order ?? 0,
            });
            const saved = await manager.save(category_attribute_entity_1.CategoryAttribute, attribute);
            if (dto.options?.length) {
                const options = dto.options.map((o) => manager.create(attribute_option_entity_1.AttributeOption, {
                    attributeId: saved.id,
                    label: o.label,
                    value: o.value,
                }));
                saved.options = await manager.save(attribute_option_entity_1.AttributeOption, options);
            }
            else {
                saved.options = [];
            }
            return saved;
        });
    }
    async findByCategory(categoryId) {
        const category = await this.categoryRepository.findOne({
            where: { id: categoryId },
        });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        return this.attributeRepository.find({
            where: { categoryId },
            relations: ['options'],
            order: { order: 'ASC', name: 'ASC' },
        });
    }
    async findByCategoryPublic(categoryId) {
        const category = await this.categoryRepository.findOne({
            where: { id: categoryId },
        });
        if (!category || !category.isActive) {
            throw new common_1.NotFoundException('Category not found');
        }
        return this.attributeRepository.find({
            where: { categoryId },
            relations: ['options'],
            order: { order: 'ASC', name: 'ASC' },
        });
    }
    async findOne(id) {
        const attr = await this.attributeRepository.findOne({
            where: { id },
            relations: ['options'],
        });
        if (!attr) {
            throw new common_1.NotFoundException('Attribute not found');
        }
        return attr;
    }
    async update(id, dto) {
        const attribute = await this.findOne(id);
        Object.assign(attribute, dto);
        return this.attributeRepository.save(attribute);
    }
    async remove(id) {
        const attribute = await this.findOne(id);
        await this.attributeRepository.remove(attribute);
    }
    async addOption(attributeId, dto) {
        const attribute = await this.findOne(attributeId);
        if (attribute.type !== enums_1.AttributeType.SELECT) {
            throw new common_1.BadRequestException('Options can only be added to SELECT type attributes');
        }
        const option = this.optionRepository.create({
            attributeId,
            label: dto.label,
            value: dto.value,
        });
        return this.optionRepository.save(option);
    }
    async updateOption(optionId, dto) {
        const option = await this.optionRepository.findOne({ where: { id: optionId } });
        if (!option) {
            throw new common_1.NotFoundException('Option not found');
        }
        Object.assign(option, dto);
        return this.optionRepository.save(option);
    }
    async removeOption(optionId) {
        const option = await this.optionRepository.findOne({ where: { id: optionId } });
        if (!option) {
            throw new common_1.NotFoundException('Option not found');
        }
        await this.optionRepository.remove(option);
    }
};
exports.AttributeService = AttributeService;
exports.AttributeService = AttributeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_attribute_entity_1.CategoryAttribute)),
    __param(1, (0, typeorm_1.InjectRepository)(attribute_option_entity_1.AttributeOption)),
    __param(2, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], AttributeService);
//# sourceMappingURL=attribute.service.js.map