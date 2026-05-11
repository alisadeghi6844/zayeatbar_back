import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryFilterQueryDto } from './dto/category-filter-query.dto';
export declare class CategoryService {
    private readonly categoryRepository;
    constructor(categoryRepository: Repository<Category>);
    create(dto: CreateCategoryDto): Promise<Category>;
    findAllPublic(options?: {
        showOnHomePage?: boolean;
    }): Promise<Category[]>;
    findAllAdmin(query?: CategoryFilterQueryDto): Promise<Category[]>;
    findOne(id: string): Promise<Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<Category>;
    remove(id: string): Promise<void>;
    setHomepageVisibility(id: string, showOnHomePage: boolean): Promise<Category>;
    private withImagePath;
    private filterCategoryTree;
    getAllDescendantIds(categoryId: string): Promise<string[]>;
    expandParentIdsToDescendants(parentIds: string[]): Promise<string[]>;
    getSelfAncestorsAndDescendantsIds(categoryId: string): Promise<string[]>;
    areValidParentCategories(categoryIds: string[]): Promise<boolean>;
}
