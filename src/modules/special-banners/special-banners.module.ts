import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { FilesModule } from '../files/files.module';
import { SpecialBanner } from './entities/special-banner.entity';
import { SpecialBannersService } from './special-banners.service';
import { SpecialBannersController } from './special-banners.controller';
import { AdminSpecialBannersController } from './admin-special-banners.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SpecialBanner]), AuthModule, FilesModule],
  controllers: [SpecialBannersController, AdminSpecialBannersController],
  providers: [SpecialBannersService],
  exports: [SpecialBannersService, TypeOrmModule],
})
export class SpecialBannersModule {}

