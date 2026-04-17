import { AttributeService } from './attribute.service';
import { CreateAttributeDto, UpdateAttributeDto, CreateAttributeOptionDto } from './dto';
export declare class AttributeController {
    private readonly attributeService;
    constructor(attributeService: AttributeService);
    create(categoryId: string, dto: CreateAttributeDto): Promise<import("./entities").CategoryAttribute>;
    findByCategory(categoryId: string): Promise<import("./entities").CategoryAttribute[]>;
    update(id: string, dto: UpdateAttributeDto): Promise<import("./entities").CategoryAttribute>;
    remove(id: string): Promise<void>;
    addOption(attributeId: string, dto: CreateAttributeOptionDto): Promise<import("./entities").AttributeOption>;
    updateOption(optionId: string, dto: CreateAttributeOptionDto): Promise<import("./entities").AttributeOption>;
    removeOption(optionId: string): Promise<void>;
}
