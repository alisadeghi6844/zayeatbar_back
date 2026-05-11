import { CategoryService } from './category.service';
import { CategoryFilterQueryDto, CreateCategoryDto, SetCategoryHomepageVisibilityDto, UpdateCategoryDto } from './dto';
import { FilesService } from '../files/files.service';
export declare class CategoryController {
    private readonly categoryService;
    private readonly filesService;
    constructor(categoryService: CategoryService, filesService: FilesService);
    create(dto: CreateCategoryDto, image?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<import("./entities").Category>;
    findPublic(): Promise<import("./entities").Category[]>;
    findAdmin(query: CategoryFilterQueryDto): Promise<import("./entities").Category[]>;
    findOne(id: string): Promise<import("./entities").Category>;
    update(id: string, dto: UpdateCategoryDto, image?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<import("./entities").Category>;
    setHomepageVisibility(id: string, dto: SetCategoryHomepageVisibilityDto): Promise<import("./entities").Category>;
    remove(id: string): Promise<void>;
}
