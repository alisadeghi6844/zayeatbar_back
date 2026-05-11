import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { BlogService } from './blog.service';
import {
  BlogCategoriesQueryDto,
  BlogPostsQueryDto,
  CreateBlogCategoryDto,
  CreateBlogPostDto,
  UpdateBlogCategoryDto,
  UpdateBlogPostDto,
} from './dto';
import { FilesService } from '../files/files.service';

@ApiTags('admin-blog')
@Controller('admin/blog')
@AdminOnly()
export class AdminBlogController {
  constructor(
    private readonly blogService: BlogService,
    private readonly filesService: FilesService,
  ) {}

  @Post('categories')
  @ApiOperation({ summary: 'Create blog category' })
  createCategory(@Body() dto: CreateBlogCategoryDto) {
    return this.blogService.createCategory(dto);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Admin list blog categories' })
  listCategories(@Query() query: BlogCategoriesQueryDto) {
    return this.blogService.findAdminCategories(query);
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Get single blog category' })
  getCategory(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.findCategoryById(id);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update blog category' })
  updateCategory(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBlogCategoryDto) {
    return this.blogService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: 'Delete blog category' })
  async deleteCategory(@Param('id', ParseUUIDPipe) id: string) {
    await this.blogService.removeCategory(id);
    return { success: true };
  }

  @Post('posts')
  @UseInterceptors(FileInterceptor('coverImage'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateBlogPostDto })
  @ApiOperation({ summary: 'Create blog post' })
  async createPost(
    @Req() req: Request,
    @Body() dto: CreateBlogPostDto,
    @UploadedFile()
    coverImage?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ) {
    if (coverImage?.buffer) {
      const stored = await this.filesService.saveUpload(coverImage, 'blog');
      dto.coverImageFileId = stored.id;
    }
    return this.blogService.createPost(dto, req.user?.id);
  }

  @Get('posts')
  @ApiOperation({ summary: 'Admin list blog posts' })
  listPosts(@Query() query: BlogPostsQueryDto) {
    return this.blogService.findAdminPosts(query);
  }

  @Get('posts/:id')
  @ApiOperation({ summary: 'Get single blog post by id' })
  getPost(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.findPostById(id);
  }

  @Patch('posts/:id')
  @UseInterceptors(FileInterceptor('coverImage'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateBlogPostDto })
  @ApiOperation({ summary: 'Update blog post' })
  async updatePost(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBlogPostDto,
    @UploadedFile()
    coverImage?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ) {
    if (coverImage?.buffer) {
      const stored = await this.filesService.saveUpload(coverImage, 'blog');
      dto.coverImageFileId = stored.id;
    }
    return this.blogService.updatePost(id, dto, req.user?.id);
  }

  @Patch('posts/:id/publish')
  @ApiOperation({ summary: 'Publish blog post' })
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.publishPost(id);
  }

  @Patch('posts/:id/unpublish')
  @ApiOperation({ summary: 'Unpublish blog post (back to draft)' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.unpublishPost(id);
  }

  @Delete('posts/:id')
  @ApiOperation({ summary: 'Delete blog post' })
  async deletePost(@Param('id', ParseUUIDPipe) id: string) {
    await this.blogService.removePost(id);
    return { success: true };
  }
}
