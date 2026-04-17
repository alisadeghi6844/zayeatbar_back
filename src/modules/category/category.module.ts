import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Category,
  CategoryAttribute,
  AttributeOption,
  ProductAttributeValue,
} from './entities';
import { CategoryService } from './category.service';
import { AttributeService } from './attribute.service';
import { CategoryController } from './category.controller';
import { AttributeController } from './attribute.controller';
import { ClientCategoryController } from './client-category.controller';
import { AuthModule } from '../auth/auth.module';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Category,
      CategoryAttribute,
      AttributeOption,
      ProductAttributeValue,
    ]),
    AuthModule,
    FilesModule,
  ],
  controllers: [CategoryController, AttributeController, ClientCategoryController],
  providers: [CategoryService, AttributeService],
  exports: [CategoryService, AttributeService, TypeOrmModule],
})
export class CategoryModule {}
