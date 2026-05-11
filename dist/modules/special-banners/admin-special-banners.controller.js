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
exports.AdminSpecialBannersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const dto_1 = require("./dto");
const special_banners_service_1 = require("./special-banners.service");
let AdminSpecialBannersController = class AdminSpecialBannersController {
    constructor(service) {
        this.service = service;
    }
    toFileResponse(file) {
        return {
            id: file.id,
            originalName: file.originalName,
            fileName: file.fileName,
            mimeType: file.mimeType,
            size: file.size,
            diskPath: file.diskPath,
            publicPath: file.publicPath,
            bucket: file.bucket,
            createdAt: file.createdAt,
            updatedAt: file.updatedAt,
        };
    }
    toResponse(row) {
        return {
            id: row.id,
            userId: row.userId,
            title: row.title,
            description: row.description,
            status: row.status,
            rejectReason: row.rejectReason,
            startAt: row.startAt,
            endAt: row.endAt,
            isActive: row.isActive,
            image: this.toFileResponse(row.imageFile),
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
        };
    }
    async list(query) {
        const res = await this.service.adminList(query);
        return {
            ...res,
            data: res.data.map((r) => this.toResponse(r)),
        };
    }
    async findOne(id) {
        const row = await this.service.adminFindOne(id);
        return this.toResponse(row);
    }
    async update(id, dto) {
        const row = await this.service.adminUpdate(id, dto);
        return this.toResponse(row);
    }
    async approve(id) {
        const row = await this.service.adminApprove(id);
        return this.toResponse(row);
    }
    async reject(id, dto) {
        const row = await this.service.adminReject(id, dto);
        return this.toResponse(row);
    }
    async updateExpiration(id, dto) {
        const row = await this.service.adminUpdateExpiration(id, dto);
        return this.toResponse(row);
    }
    async reactivate(id) {
        const row = await this.service.adminReactivate(id);
        return this.toResponse(row);
    }
};
exports.AdminSpecialBannersController = AdminSpecialBannersController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List special banners (admin)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.AdminSpecialBannersQueryDto]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get special banner by id (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Edit special banner content (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.AdminUpdateSpecialBannerDto]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve and activate for 10 days (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject with reason (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.AdminRejectSpecialBannerDto]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "reject", null);
__decorate([
    (0, common_1.Patch)(':id/expiration'),
    (0, swagger_1.ApiOperation)({ summary: 'Update endAt (cannot exceed 10 days from startAt) (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.AdminUpdateSpecialBannerExpirationDto]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "updateExpiration", null);
__decorate([
    (0, common_1.Post)(':id/reactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Reactivate (start now, 10 days) after expiration (admin)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminSpecialBannersController.prototype, "reactivate", null);
exports.AdminSpecialBannersController = AdminSpecialBannersController = __decorate([
    (0, swagger_1.ApiTags)('admin-special-banners'),
    (0, common_1.Controller)('admin/special-banners'),
    (0, admin_only_decorator_1.AdminOnly)(),
    __metadata("design:paramtypes", [special_banners_service_1.SpecialBannersService])
], AdminSpecialBannersController);
//# sourceMappingURL=admin-special-banners.controller.js.map