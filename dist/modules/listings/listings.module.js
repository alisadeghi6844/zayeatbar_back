"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const entities_1 = require("./entities");
const listings_controller_1 = require("./listings.controller");
const admin_listings_controller_1 = require("./admin-listings.controller");
const listings_service_1 = require("./listings.service");
const entities_2 = require("../category/entities");
const category_module_1 = require("../category/category.module");
const user_entity_1 = require("../users/entities/user.entity");
const auth_module_1 = require("../auth/auth.module");
const admin_guard_1 = require("../../common/guards/admin.guard");
const super_admin_guard_1 = require("../../common/guards/super-admin.guard");
const files_module_1 = require("../files/files.module");
const location_module_1 = require("../location/location.module");
let ListingsModule = class ListingsModule {
};
exports.ListingsModule = ListingsModule;
exports.ListingsModule = ListingsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Listing,
                entities_1.ListingMedia,
                entities_1.ListingAttributeValue,
                entities_2.Category,
                entities_2.CategoryAttribute,
                user_entity_1.User,
            ]),
            auth_module_1.AuthModule,
            category_module_1.CategoryModule,
            files_module_1.FilesModule,
            location_module_1.LocationModule,
        ],
        controllers: [listings_controller_1.ListingsController, admin_listings_controller_1.AdminListingsController],
        providers: [listings_service_1.ListingsService, admin_guard_1.AdminGuard, super_admin_guard_1.SuperAdminGuard],
        exports: [typeorm_1.TypeOrmModule, listings_service_1.ListingsService],
    })
], ListingsModule);
//# sourceMappingURL=listings.module.js.map