import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { AttributeService } from './attribute.service';

/**
 * Client-facing category & attribute endpoints (no admin token).
 * Use these from the mobile app / public site instead of `/admin/categories`.
 */
@ApiTags('Client — Categories')
@Controller('client')
export class ClientCategoryController {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly attributeService: AttributeService,
  ) {}

  @Get('categories')
  @ApiOperation({
    summary: '[Client] Active category tree (for listing / ad creation)',
  })
  listCategories() {
    return this.categoryService.findAllPublic();
  }

  @Get('categories/:categoryId/attributes')
  @ApiOperation({
    summary: '[Client] Attributes for a category (dynamic form fields)',
  })
  listAttributes(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.attributeService.findByCategoryPublic(categoryId);
  }
}
