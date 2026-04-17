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
exports.AttributeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const attribute_service_1 = require("./attribute.service");
const dto_1 = require("./dto");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
let AttributeController = class AttributeController {
    attributeService;
    constructor(attributeService) {
        this.attributeService = attributeService;
    }
    create(categoryId, dto) {
        return this.attributeService.create(categoryId, dto);
    }
    findByCategory(categoryId) {
        return this.attributeService.findByCategory(categoryId);
    }
    update(id, dto) {
        return this.attributeService.update(id, dto);
    }
    remove(id) {
        return this.attributeService.remove(id);
    }
    addOption(attributeId, dto) {
        return this.attributeService.addOption(attributeId, dto);
    }
    updateOption(optionId, dto) {
        return this.attributeService.updateOption(optionId, dto);
    }
    removeOption(optionId) {
        return this.attributeService.removeOption(optionId);
    }
};
exports.AttributeController = AttributeController;
__decorate([
    (0, common_1.Post)('admin/categories/:categoryId/attributes'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Add attribute to category' }),
    (0, swagger_1.ApiCreatedResponse)(),
    __param(0, (0, common_1.Param)('categoryId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.CreateAttributeDto]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('categories/:categoryId/attributes'),
    (0, swagger_1.ApiOperation)({ summary: '[Public] Get attributes for a category' }),
    (0, swagger_1.ApiOkResponse)(),
    __param(0, (0, common_1.Param)('categoryId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "findByCategory", null);
__decorate([
    (0, common_1.Patch)('admin/attributes/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Update attribute' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateAttributeDto]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('admin/attributes/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Delete attribute (cascades options)' }),
    (0, swagger_1.ApiNoContentResponse)(),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('admin/attributes/:attributeId/options'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Add option to SELECT attribute' }),
    (0, swagger_1.ApiCreatedResponse)(),
    __param(0, (0, common_1.Param)('attributeId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.CreateAttributeOptionDto]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "addOption", null);
__decorate([
    (0, common_1.Patch)('admin/attribute-options/:optionId'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Update an option' }),
    __param(0, (0, common_1.Param)('optionId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.CreateAttributeOptionDto]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "updateOption", null);
__decorate([
    (0, common_1.Delete)('admin/attribute-options/:optionId'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Delete an option' }),
    (0, swagger_1.ApiNoContentResponse)(),
    __param(0, (0, common_1.Param)('optionId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttributeController.prototype, "removeOption", null);
exports.AttributeController = AttributeController = __decorate([
    (0, swagger_1.ApiTags)('Attributes'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [attribute_service_1.AttributeService])
], AttributeController);
//# sourceMappingURL=attribute.controller.js.map