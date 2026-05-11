"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecialBannersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("../auth/auth.module");
const files_module_1 = require("../files/files.module");
const special_banner_entity_1 = require("./entities/special-banner.entity");
const special_banners_service_1 = require("./special-banners.service");
const special_banners_controller_1 = require("./special-banners.controller");
const admin_special_banners_controller_1 = require("./admin-special-banners.controller");
let SpecialBannersModule = class SpecialBannersModule {
};
exports.SpecialBannersModule = SpecialBannersModule;
exports.SpecialBannersModule = SpecialBannersModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([special_banner_entity_1.SpecialBanner]), auth_module_1.AuthModule, files_module_1.FilesModule],
        controllers: [special_banners_controller_1.SpecialBannersController, admin_special_banners_controller_1.AdminSpecialBannersController],
        providers: [special_banners_service_1.SpecialBannersService],
        exports: [special_banners_service_1.SpecialBannersService, typeorm_1.TypeOrmModule],
    })
], SpecialBannersModule);
//# sourceMappingURL=special-banners.module.js.map