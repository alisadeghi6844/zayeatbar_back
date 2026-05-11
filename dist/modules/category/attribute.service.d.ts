import { DataSource, Repository } from 'typeorm';
import { CategoryAttribute } from './entities/category-attribute.entity';
import { AttributeOption } from './entities/attribute-option.entity';
import { Category } from './entities/category.entity';
import { CreateAttributeDto, UpdateAttributeDto, CreateAttributeOptionDto } from './dto';
export declare class AttributeService {
    private readonly attributeRepository;
    private readonly optionRepository;
    private readonly categoryRepository;
    private readonly dataSource;
    constructor(attributeRepository: Repository<CategoryAttribute>, optionRepository: Repository<AttributeOption>, categoryRepository: Repository<Category>, dataSource: DataSource);
    create(categoryId: string, dto: CreateAttributeDto): Promise<CategoryAttribute>;
    findByCategory(categoryId: string): Promise<CategoryAttribute[]>;
    findByCategoryPublic(categoryId: string): Promise<CategoryAttribute[]>;
    findOne(id: string): Promise<CategoryAttribute>;
    update(id: string, dto: UpdateAttributeDto): Promise<CategoryAttribute>;
    remove(id: string): Promise<void>;
    addOption(attributeId: string, dto: CreateAttributeOptionDto): Promise<AttributeOption>;
    updateOption(optionId: string, dto: Partial<CreateAttributeOptionDto>): Promise<AttributeOption>;
    removeOption(optionId: string): Promise<void>;
}
