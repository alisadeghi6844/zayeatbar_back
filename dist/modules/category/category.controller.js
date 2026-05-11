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
exports.CategoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const category_service_1 = require("./category.service");
const dto_1 = require("./dto");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const files_service_1 = require("../files/files.service");
let CategoryController = class CategoryController {
    constructor(categoryService, filesService) {
        this.categoryService = categoryService;
        this.filesService = filesService;
    }
    async create(dto, image) {
        if (image?.buffer) {
            const stored = await this.filesService.saveUpload(image, 'categories');
            dto.imageFileId = stored.id;
        }
        return this.categoryService.create(dto);
    }
    findPublic() {
        return this.categoryService.findAllPublic();
    }
    findAdmin(query) {
        return this.categoryService.findAllAdmin(query);
    }
    findOne(id) {
        return this.categoryService.findOne(id);
    }
    async update(id, dto, image) {
        if (image?.buffer) {
            const stored = await this.filesService.saveUpload(image, 'categories');
            dto.imageFileId = stored.id;
        }
        return this.categoryService.update(id, dto);
    }
    setHomepageVisibility(id, dto) {
        return this.categoryService.setHomepageVisibility(id, dto.showOnHomePage);
    }
    remove(id) {
        return this.categoryService.remove(id);
    }
};
exports.CategoryController = CategoryController;
__decorate([
    (0, common_1.Post)('admin/categories'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image', {
        limits: { fileSize: 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                isActive: { type: 'boolean' },
                showOnHomePage: { type: 'boolean' },
                parentId: { type: 'string', format: 'uuid' },
                imageFileId: { type: 'string', format: 'uuid' },
                image: { type: 'string', format: 'binary' },
            },
            required: ['name'],
        },
    }),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Create a new category' }),
    (0, swagger_1.ApiCreatedResponse)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateCategoryDto, Object]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: '[Public] Active categories (tree)' }),
    (0, swagger_1.ApiOkResponse)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CategoryController.prototype, "findPublic", null);
__decorate([
    (0, common_1.Get)('admin/categories'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] All categories (tree, including inactive)' }),
    (0, swagger_1.ApiQuery)({ name: 'name', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'isActive', required: false, type: Boolean }),
    (0, swagger_1.ApiOkResponse)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CategoryFilterQueryDto]),
    __metadata("design:returntype", void 0)
], CategoryController.prototype, "findAdmin", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: '[Public] Get single active category with attributes' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoryController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)('admin/categories/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image', {
        limits: { fileSize: 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string' },
                isActive: { type: 'boolean' },
                showOnHomePage: { type: 'boolean' },
                parentId: { type: 'string', format: 'uuid' },
                imageFileId: { type: 'string', format: 'uuid' },
                image: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Update category' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateCategoryDto, Object]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)('admin/categories/:id/homepage-visibility'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Set category homepage visibility flag' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.SetCategoryHomepageVisibilityDto]),
    __metadata("design:returntype", void 0)
], CategoryController.prototype, "setHomepageVisibility", null);
__decorate([
    (0, common_1.Delete)('admin/categories/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Delete category (blocked if has children)' }),
    (0, swagger_1.ApiNoContentResponse)(),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CategoryController.prototype, "remove", null);
exports.CategoryController = CategoryController = __decorate([
    (0, swagger_1.ApiTags)('Categories'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [category_service_1.CategoryService,
        files_service_1.FilesService])
], CategoryController);
//# sourceMappingURL=category.controller.js.map