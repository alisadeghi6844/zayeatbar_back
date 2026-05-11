import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogCategory, BlogPost } from './entities';
import { BlogService } from './blog.service';
import { AdminBlogController } from './admin-blog.controller';
import { ClientBlogController } from './client-blog.controller';
import { AuthModule } from '../auth/auth.module';
import { FilesModule } from '../files/files.module';
import { AdminGuard } from '../../common/guards/admin.guard';

@Module({
  imports: [TypeOrmModule.forFeature([BlogCategory, BlogPost]), AuthModule, FilesModule],
  providers: [BlogService, AdminGuard],
  controllers: [AdminBlogController, ClientBlogController],
  exports: [TypeOrmModule, BlogService],
})
export class BlogModule {}
