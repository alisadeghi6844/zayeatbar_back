"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const entities_1 = require("./entities");
const category_service_1 = require("./category.service");
const attribute_service_1 = require("./attribute.service");
const category_controller_1 = require("./category.controller");
const attribute_controller_1 = require("./attribute.controller");
const client_category_controller_1 = require("./client-category.controller");
const auth_module_1 = require("../auth/auth.module");
const files_module_1 = require("../files/files.module");
let CategoryModule = class CategoryModule {
};
exports.CategoryModule = CategoryModule;
exports.CategoryModule = CategoryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                entities_1.Category,
                entities_1.CategoryAttribute,
                entities_1.AttributeOption,
                entities_1.ProductAttributeValue,
            ]),
            auth_module_1.AuthModule,
            files_module_1.FilesModule,
        ],
        controllers: [category_controller_1.CategoryController, attribute_controller_1.AttributeController, client_category_controller_1.ClientCategoryController],
        providers: [category_service_1.CategoryService, attribute_service_1.AttributeService],
        exports: [category_service_1.CategoryService, attribute_service_1.AttributeService, typeorm_1.TypeOrmModule],
    })
], CategoryModule);
//# sourceMappingURL=category.module.js.map