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
exports.AdminListingsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const super_admin_only_decorator_1 = require("../../common/decorators/super-admin-only.decorator");
const listings_service_1 = require("./listings.service");
const dto_1 = require("./dto");
const files_service_1 = require("../files/files.service");
const listings_constants_1 = require("./listings.constants");
let AdminListingsController = class AdminListingsController {
    constructor(listingsService, filesService) {
        this.listingsService = listingsService;
        this.filesService = filesService;
    }
    async findAllForAdmin(query) {
        return this.listingsService.findAllForAdmin(query);
    }
    async createForUser(req, dto, images) {
        const { userId, phone, companyName, ...rest } = dto;
        const created = await this.listingsService.createListingForUserByReference(rest, { adminId: req.user.id, userId, phone, companyName });
        if (!images?.length) {
            return created;
        }
        const imageFiles = images.filter((file) => file?.mimetype?.startsWith('image/'));
        if (!imageFiles.length) {
            throw new common_1.BadRequestException('At least one valid image file is required');
        }
        this.listingsService.validateRawListingImageFiles(imageFiles);
        const storedFiles = await Promise.all(imageFiles.map((file) => this.filesService.saveUpload(file, 'listing-images')));
        const fileIds = storedFiles.map((file) => file.id);
        return this.listingsService.addImagesByAdmin(created.id, fileIds, fileIds[0]);
    }
    async findOneForAdmin(id) {
        return this.listingsService.findOneForAdmin(id);
    }
    async deleteByAdmin(req, id) {
        await this.listingsService.deleteByAdmin(id, req.user.id);
        return { success: true };
    }
    async approve(req, id) {
        return this.listingsService.approveByAdmin(id, req.user.id);
    }
    async updateByAdmin(id, dto) {
        return this.listingsService.updateByAdmin(id, dto);
    }
    async reject(req, id, dto) {
        return this.listingsService.rejectByAdmin(id, req.user.id, dto);
    }
    async setHomepageVisibility(req, id, dto) {
        return this.listingsService.setHomepageVisibilityByAdmin(id, req.user.id, dto.showOnHomePage);
    }
    async refreshExpiration(req, id, dto) {
        return this.listingsService.refreshExpirationByAdmin(id, req.user.id, dto.days);
    }
};
exports.AdminListingsController = AdminListingsController;
__decorate([
    (0, common_1.Get)(),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all listings for admin (all statuses)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.ListingsQueryDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "findAllForAdmin", null);
__decorate([
    (0, common_1.Post)(),
    (0, super_admin_only_decorator_1.SuperAdminOnly)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 10, {
        limits: { fileSize: listings_constants_1.LISTING_IMAGE_MAX_TOTAL_BYTES },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: dto_1.AdminCreateListingForUserDto }),
    (0, swagger_1.ApiOperation)({
        summary: 'Create listing for user by userId or phone (SUPER_ADMIN only)',
        description: 'تمام فیلدهای ساخت آگهی را می‌گیرد. برای تعیین مالک آگهی، ارسال یکی از userId یا phone الزامی است.',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.AdminCreateListingForUserDto,
        Array]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "createForUser", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get single listing (admin: full access to any listing)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "findOneForAdmin", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete listing by admin' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "deleteByAdmin", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Approve listing by admin' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Edit listing by admin (all editable listing fields)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateListingDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "updateByAdmin", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Reject listing by reason (required)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.AdminRejectListingDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "reject", null);
__decorate([
    (0, common_1.Patch)(':id/homepage-visibility'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Set listing homepage visibility flag (admin)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.AdminSetHomepageVisibilityDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "setHomepageVisibility", null);
__decorate([
    (0, common_1.Patch)(':id/refresh-expiration'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'تمدید زمان انقضای آگهی',
        description: 'این endpoint زمان انقضای آگهی را تمدید می‌کند. اگر days ارسال نشود، از مقدار پیش‌فرض env استفاده می‌شود.',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.AdminRefreshExpirationDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "refreshExpiration", null);
exports.AdminListingsController = AdminListingsController = __decorate([
    (0, swagger_1.ApiTags)('admin-listings'),
    (0, common_1.Controller)('admin/listings'),
    __metadata("design:paramtypes", [listings_service_1.ListingsService,
        files_service_1.FilesService])
], AdminListingsController);
//# sourceMappingURL=admin-listings.controller.js.map