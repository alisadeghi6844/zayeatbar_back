"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const config_2 = require("./config");
const users_module_1 = require("./modules/users/users.module");
const auth_module_1 = require("./modules/auth/auth.module");
const seed_module_1 = require("./modules/seed/seed.module");
const category_module_1 = require("./modules/category/category.module");
const admin_users_module_1 = require("./modules/admin-users/admin-users.module");
const files_module_1 = require("./modules/files/files.module");
const account_module_1 = require("./modules/account/account.module");
const location_module_1 = require("./modules/location/location.module");
const listings_module_1 = require("./modules/listings/listings.module");
const billing_module_1 = require("./modules/billing/billing.module");
const price_module_1 = require("./price/price.module");
const blog_module_1 = require("./modules/blog/blog.module");
const contact_module_1 = require("./modules/contact/contact.module");
const special_banners_module_1 = require("./modules/special-banners/special-banners.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [config_2.databaseConfig, config_2.appConfig, config_2.smsConfig],
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => {
                    const dbConfig = configService.get('database');
                    if (!dbConfig) {
                        throw new Error('Database configuration not found');
                    }
                    return dbConfig;
                },
                inject: [config_1.ConfigService],
            }),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            seed_module_1.SeedModule,
            category_module_1.CategoryModule,
            admin_users_module_1.AdminUsersModule,
            files_module_1.FilesModule,
            account_module_1.AccountModule,
            location_module_1.LocationModule,
            listings_module_1.ListingsModule,
            billing_module_1.BillingModule,
            price_module_1.PriceModule,
            blog_module_1.BlogModule,
            contact_module_1.ContactModule,
            special_banners_module_1.SpecialBannersModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map