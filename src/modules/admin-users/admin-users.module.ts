import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserLoginLog } from '../auth/entities';
import { AdminUsersService } from './admin-users.service';
import { AdminUsersController } from './admin-users.controller';
import { AuthModule } from '../auth/auth.module';
import { FilesModule } from '../files/files.module';
import { SuperAdminGuard } from '../../common/guards/super-admin.guard';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserLoginLog]), AuthModule, FilesModule],
  controllers: [AdminUsersController],
  providers: [AdminUsersService, SuperAdminGuard],
  exports: [AdminUsersService],
})
export class AdminUsersModule {}
