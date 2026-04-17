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
exports.ListingsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const auth_guard_1 = require("../../common/guards/auth.guard");
const listings_service_1 = require("./listings.service");
const dto_1 = require("./dto");
const files_service_1 = require("../files/files.service");
let ListingsController = class ListingsController {
    listingsService;
    filesService;
    constructor(listingsService, filesService) {
        this.listingsService = listingsService;
        this.filesService = filesService;
    }
    async create(req, dto, images) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        const created = await this.listingsService.create(ownerId, dto);
        if (!images?.length) {
            return created;
        }
        const imageFiles = images.filter((file) => file?.mimetype?.startsWith('image/'));
        if (!imageFiles.length) {
            throw new common_1.BadRequestException('At least one valid image file is required');
        }
        const storedFiles = await Promise.all(imageFiles.map((file) => this.filesService.saveUpload(file, 'listing-images')));
        const fileIds = storedFiles.map((file) => file.id);
        return this.listingsService.addImages(ownerId, created.id, fileIds, fileIds[0]);
    }
    async findMyListings(req, query) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        return this.listingsService.findMine(ownerId, query);
    }
    async findAllMyListings(req, query) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        return this.listingsService.findMine(ownerId, query);
    }
    async findOneMine(req, id) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        return this.listingsService.findOneMine(ownerId, id);
    }
    async findAll(query) {
        return this.listingsService.findAll(query);
    }
    async findOnePublic(id) {
        return this.listingsService.findOnePublic(id);
    }
    async updateMyListing(req, id, dto, images) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        await this.listingsService.updateMyListing(ownerId, id, dto);
        if (!images?.length) {
            return this.listingsService.replaceListingImages(ownerId, id, []);
        }
        const imageFiles = images.filter((file) => file?.mimetype?.startsWith('image/'));
        if (!imageFiles.length) {
            throw new common_1.BadRequestException('At least one valid image file is required');
        }
        const storedFiles = await Promise.all(imageFiles.map((file) => this.filesService.saveUpload(file, 'listing-images')));
        const fileIds = storedFiles.map((file) => file.id);
        return this.listingsService.replaceListingImages(ownerId, id, fileIds);
    }
    async deleteMyListing(req, id) {
        const ownerId = req.user?.id;
        if (!ownerId) {
            throw new common_1.UnauthorizedException();
        }
        await this.listingsService.deleteMyListing(ownerId, id);
        return { success: true };
    }
};
exports.ListingsController = ListingsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 10, {
        limits: { fileSize: 2 * 1024 * 1024 },
    })),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: dto_1.CreateListingDto }),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new listing (status defaults to PENDING)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.CreateListingDto,
        Array]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user listings (includes reject reason)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.ListingsQueryDto]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "findMyListings", null);
__decorate([
    (0, common_1.Get)('my/all'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all current user listings (all statuses and states)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.ListingsQueryDto]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "findAllMyListings", null);
__decorate([
    (0, common_1.Get)('my/:id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get one of current user listings (any status, expiry, isActive)',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "findOneMine", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all approved listings for public/client side' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.ListingsQueryDto]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get single listing (public): APPROVED + isActive + not past expiresAt (7 days from approval)',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "findOnePublic", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 10, {
        limits: { fileSize: 2 * 1024 * 1024 },
    })),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: dto_1.UpdateListingDto }),
    (0, swagger_1.ApiOperation)({
        summary: 'Edit listing (multipart like create). Images in `images` replace all previous images; omit files to remove all images. VIDEO is unchanged.',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.UpdateListingDto,
        Array]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "updateMyListing", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete current user listing' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ListingsController.prototype, "deleteMyListing", null);
exports.ListingsController = ListingsController = __decorate([
    (0, swagger_1.ApiTags)('listings'),
    (0, common_1.Controller)('listings'),
    __metadata("design:paramtypes", [listings_service_1.ListingsService,
        files_service_1.FilesService])
], ListingsController);
//# sourceMappingURL=listings.controller.js.map