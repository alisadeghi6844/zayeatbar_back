"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientCategoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const category_service_1 = require("./category.service");
const attribute_service_1 = require("./attribute.service");
let ClientCategoryController = class ClientCategoryController {
    constructor(categoryService, attributeService) {
        this.categoryService = categoryService;
        this.attributeService = attributeService;
    }
    listCategories(showOnHomePage) {
        const parsed = typeof showOnHomePage === 'boolean'
            ? showOnHomePage
            : typeof showOnHomePage === 'string'
                ? showOnHomePage.toLowerCase() === 'true'
                : undefined;
        return this.categoryService.findAllPublic({ showOnHomePage: parsed });
    }
    listAttributes(categoryId) {
        return this.attributeService.findByCategoryPublic(categoryId);
    }
};
exports.ClientCategoryController = ClientCategoryController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({
        summary: '[Client] Active category tree (for listing / ad creation)',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'showOnHomePage',
        required: false,
        type: Boolean,
        description: 'When true, returns only categories flagged by admin for homepage (still active only).',
    }),
    __param(0, (0, common_1.Query)('showOnHomePage')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ClientCategoryController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Get)('categories/:categoryId/attributes'),
    (0, swagger_1.ApiOperation)({
        summary: '[Client] Attributes for a category (dynamic form fields)',
    }),
    __param(0, (0, common_1.Param)('categoryId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientCategoryController.prototype, "listAttributes", null);
exports.ClientCategoryController = ClientCategoryController = __decorate([
    (0, swagger_1.ApiTags)('Client — Categories'),
    (0, common_1.Controller)('client'),
    __metadata("design:paramtypes", [category_service_1.CategoryService,
        attribute_service_1.AttributeService])
], ClientCategoryController);
//# sourceMappingURL=client-category.controller.js.map