import { CategoryService } from './category.service';
import { AttributeService } from './attribute.service';
export declare class ClientCategoryController {
    private readonly categoryService;
    private readonly attributeService;
    constructor(categoryService: CategoryService, attributeService: AttributeService);
    listCategories(showOnHomePage?: string | boolean): Promise<import("./entities").Category[]>;
    listAttributes(categoryId: string): Promise<import("./entities").CategoryAttribute[]>;
}
