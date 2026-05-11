import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig, appConfig, smsConfig } from './config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { SeedModule } from './modules/seed/seed.module';
import { CategoryModule } from './modules/category/category.module';
import { AdminUsersModule } from './modules/admin-users/admin-users.module';
import { FilesModule } from './modules/files/files.module';
import { AccountModule } from './modules/account/account.module';
import { LocationModule } from './modules/location/location.module';
import { ListingsModule } from './modules/listings/listings.module';
import { BillingModule } from './modules/billing/billing.module';
import { PriceModule } from './price/price.module';
import { BlogModule } from './modules/blog/blog.module';
import { ContactModule } from './modules/contact/contact.module';
import { SpecialBannersModule } from './modules/special-banners/special-banners.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig, smsConfig],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get('database');
        if (!dbConfig) {
          throw new Error('Database configuration not found');
        }
        return dbConfig;
      },
      inject: [ConfigService],
    }),
    UsersModule,
    AuthModule,
    SeedModule,
    CategoryModule,
    AdminUsersModule,
    FilesModule,
    AccountModule,
    LocationModule,
    ListingsModule,
    BillingModule,
    PriceModule,
    BlogModule,
    ContactModule,
    SpecialBannersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
