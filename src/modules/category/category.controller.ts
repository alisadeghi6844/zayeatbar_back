import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiConsumes,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoryService } from './category.service';
import {
  CategoryFilterQueryDto,
  CreateCategoryDto,
  SetCategoryHomepageVisibilityDto,
  UpdateCategoryDto,
} from './dto';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { FilesService } from '../files/files.service';

@ApiTags('Categories')
@Controller()
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly filesService: FilesService,
  ) {}

  @Post('admin/categories')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        isActive: { type: 'boolean' },
        showOnHomePage: { type: 'boolean' },
        parentId: { type: 'string', format: 'uuid' },
        imageFileId: { type: 'string', format: 'uuid' },
        image: { type: 'string', format: 'binary' },
      },
      required: ['name'],
    },
  })
  @ApiOperation({ summary: '[Admin] Create a new category' })
  @ApiCreatedResponse()
  async create(
    @Body() dto: CreateCategoryDto,
    @UploadedFile()
    image?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ) {
    if (image?.buffer) {
      const stored = await this.filesService.saveUpload(image, 'categories');
      dto.imageFileId = stored.id;
    }
    return this.categoryService.create(dto);
  }

  @Get('categories')
  @ApiOperation({ summary: '[Public] Active categories (tree)' })
  @ApiOkResponse()
  findPublic() {
    return this.categoryService.findAllPublic();
  }

  @Get('admin/categories')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] All categories (tree, including inactive)' })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiOkResponse()
  findAdmin(@Query() query: CategoryFilterQueryDto) {
    return this.categoryService.findAllAdmin(query);
  }

  @Get('categories/:id')
  @ApiOperation({ summary: '[Public] Get single active category with attributes' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.findOne(id);
  }

  @Patch('admin/categories/:id')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        isActive: { type: 'boolean' },
        showOnHomePage: { type: 'boolean' },
        parentId: { type: 'string', format: 'uuid' },
        imageFileId: { type: 'string', format: 'uuid' },
        image: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: '[Admin] Update category' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
    @UploadedFile()
    image?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ) {
    if (image?.buffer) {
      const stored = await this.filesService.saveUpload(image, 'categories');
      dto.imageFileId = stored.id;
    }
    return this.categoryService.update(id, dto);
  }

  @Patch('admin/categories/:id/homepage-visibility')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] Set category homepage visibility flag' })
  setHomepageVisibility(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetCategoryHomepageVisibilityDto,
  ) {
    return this.categoryService.setHomepageVisibility(id, dto.showOnHomePage);
  }

  @Delete('admin/categories/:id')
  @AdminOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete category (blocked if has children)' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.remove(id);
  }
}
