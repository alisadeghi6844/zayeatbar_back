import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { AuthGuard } from '../../common/guards/auth.guard';
import { StoredFile } from '../files/entities';
import { FeaturePlan } from '../billing/feature/entities/feature-plan.entity';
import { UserFeature } from '../billing/feature/entities/user-feature.entity';
import { SubscriptionPlan } from '../billing/subscription/entities/subscription-plan.entity';
import { UserSubscription } from '../billing/subscription/entities/user-subscription.entity';
import { CategoryModule } from '../category/category.module';
import { Category } from '../category/entities/category.entity';
import { LocationModule } from '../location/location.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      StoredFile,
      SubscriptionPlan,
      FeaturePlan,
      UserSubscription,
      UserFeature,
      Category,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') ?? 'your-secret-key',
      }),
      inject: [ConfigService],
    }),
    CategoryModule,
    LocationModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, AuthGuard],
  exports: [UsersService, TypeOrmModule],
})
export class UsersModule {}
