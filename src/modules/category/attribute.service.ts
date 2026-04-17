import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CategoryAttribute } from './entities/category-attribute.entity';
import { AttributeOption } from './entities/attribute-option.entity';
import { Category } from './entities/category.entity';
import {
  CreateAttributeDto,
  UpdateAttributeDto,
  CreateAttributeOptionDto,
} from './dto';
import { AttributeType } from '../../common/enums';

@Injectable()
export class AttributeService {
  constructor(
    @InjectRepository(CategoryAttribute)
    private readonly attributeRepository: Repository<CategoryAttribute>,
    @InjectRepository(AttributeOption)
    private readonly optionRepository: Repository<AttributeOption>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly dataSource: DataSource,
  ) {}

  async create(categoryId: string, dto: CreateAttributeDto): Promise<CategoryAttribute> {
    return this.dataSource.transaction(async (manager) => {
      const category = await manager.findOne(Category, {
        where: { id: categoryId },
      });
      if (!category) {
        throw new NotFoundException('Category not found');
      }

      const duplicate = await manager.findOne(CategoryAttribute, {
        where: { categoryId, key: dto.key },
      });
      if (duplicate) {
        throw new ConflictException(
          `Attribute key "${dto.key}" already exists for this category`,
        );
      }

      if (dto.type !== AttributeType.SELECT && dto.options?.length) {
        throw new BadRequestException('Options are only allowed for SELECT type attributes');
      }

      const attribute = manager.create(CategoryAttribute, {
        categoryId,
        name: dto.name,
        key: dto.key,
        type: dto.type,
        isRequired: dto.isRequired ?? false,
        isFilterable: dto.isFilterable ?? false,
        order: dto.order ?? 0,
      });

      const saved = await manager.save(CategoryAttribute, attribute);

      if (dto.options?.length) {
        const options = dto.options.map((o) =>
          manager.create(AttributeOption, {
            attributeId: saved.id,
            label: o.label,
            value: o.value,
          }),
        );
        saved.options = await manager.save(AttributeOption, options);
      } else {
        saved.options = [];
      }

      return saved;
    });
  }

  async findByCategory(categoryId: string): Promise<CategoryAttribute[]> {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.attributeRepository.find({
      where: { categoryId },
      relations: ['options'],
      order: { order: 'ASC', name: 'ASC' },
    });
  }

  /** Like `findByCategory`, but only for active categories (intended for mobile/client apps). */
  async findByCategoryPublic(categoryId: string): Promise<CategoryAttribute[]> {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });
    if (!category || !category.isActive) {
      throw new NotFoundException('Category not found');
    }

    return this.attributeRepository.find({
      where: { categoryId },
      relations: ['options'],
      order: { order: 'ASC', name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<CategoryAttribute> {
    const attr = await this.attributeRepository.findOne({
      where: { id },
      relations: ['options'],
    });
    if (!attr) {
      throw new NotFoundException('Attribute not found');
    }
    return attr;
  }

  async update(id: string, dto: UpdateAttributeDto): Promise<CategoryAttribute> {
    const attribute = await this.findOne(id);
    Object.assign(attribute, dto);
    return this.attributeRepository.save(attribute);
  }

  async remove(id: string): Promise<void> {
    const attribute = await this.findOne(id);
    await this.attributeRepository.remove(attribute);
  }

  async addOption(attributeId: string, dto: CreateAttributeOptionDto): Promise<AttributeOption> {
    const attribute = await this.findOne(attributeId);
    if (attribute.type !== AttributeType.SELECT) {
      throw new BadRequestException('Options can only be added to SELECT type attributes');
    }
    const option = this.optionRepository.create({
      attributeId,
      label: dto.label,
      value: dto.value,
    });
    return this.optionRepository.save(option);
  }

  async updateOption(
    optionId: string,
    dto: Partial<CreateAttributeOptionDto>,
  ): Promise<AttributeOption> {
    const option = await this.optionRepository.findOne({ where: { id: optionId } });
    if (!option) {
      throw new NotFoundException('Option not found');
    }
    Object.assign(option, dto);
    return this.optionRepository.save(option);
  }

  async removeOption(optionId: string): Promise<void> {
    const option = await this.optionRepository.findOne({ where: { id: optionId } });
    if (!option) {
      throw new NotFoundException('Option not found');
    }
    await this.optionRepository.remove(option);
  }
}
