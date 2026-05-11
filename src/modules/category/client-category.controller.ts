import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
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
  @ApiQuery({
    name: 'showOnHomePage',
    required: false,
    type: Boolean,
    description:
      'When true, returns only categories flagged by admin for homepage (still active only).',
  })
  listCategories(@Query('showOnHomePage') showOnHomePage?: string | boolean) {
    const parsed =
      typeof showOnHomePage === 'boolean'
        ? showOnHomePage
        : typeof showOnHomePage === 'string'
          ? showOnHomePage.toLowerCase() === 'true'
          : undefined;
    return this.categoryService.findAllPublic({ showOnHomePage: parsed });
  }

  @Get('categories/:categoryId/attributes')
  @ApiOperation({
    summary: '[Client] Attributes for a category (dynamic form fields)',
  })
  listAttributes(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.attributeService.findByCategoryPublic(categoryId);
  }
}
