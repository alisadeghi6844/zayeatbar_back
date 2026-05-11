import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { BlogCategoriesQueryDto, BlogPostsQueryDto } from './dto';

@ApiTags('client-blog')
@Controller('client/blog')
export class ClientBlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Public list of active blog categories' })
  categories(@Query() query: BlogCategoriesQueryDto) {
    return this.blogService.findPublicCategories(query);
  }

  @Get('posts')
  @ApiOperation({ summary: 'Public list of published blog posts' })
  posts(@Query() query: BlogPostsQueryDto) {
    return this.blogService.findPublicPosts(query);
  }

  @Get('posts/:id')
  @ApiOperation({ summary: 'Public single blog post by id' })
  postById(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.findPublicPostById(id);
  }

  @Get('posts/:id/related')
  @ApiOperation({ summary: 'Public related blog posts for a post id' })
  relatedPosts(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: BlogPostsQueryDto,
  ) {
    return this.blogService.findPublicRelatedPosts(id, query);
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Public single category by id' })
  categoryById(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.findCategoryById(id);
  }
}
