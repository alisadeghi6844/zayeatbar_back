import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Listing,
  ListingAttributeValue,
  ListingMedia,
} from './entities';
import { ListingsController } from './listings.controller';
import { AdminListingsController } from './admin-listings.controller';
import { ListingsService } from './listings.service';
import { Category, CategoryAttribute } from '../category/entities';
import { CategoryModule } from '../category/category.module';
import { User } from '../users/entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { AdminGuard } from '../../common/guards/admin.guard';
import { SuperAdminGuard } from '../../common/guards/super-admin.guard';
import { FilesModule } from '../files/files.module';
import { LocationModule } from '../location/location.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Listing,
      ListingMedia,
      ListingAttributeValue,
      Category,
      CategoryAttribute,
      User,
    ]),
    AuthModule,
    CategoryModule,
    FilesModule,
    LocationModule,
  ],
  controllers: [ListingsController, AdminListingsController],
  providers: [ListingsService, AdminGuard, SuperAdminGuard],
  exports: [TypeOrmModule, ListingsService],
})
export class ListingsModule {}
