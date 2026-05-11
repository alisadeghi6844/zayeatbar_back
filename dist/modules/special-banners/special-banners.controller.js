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
exports.SpecialBannersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const auth_guard_1 = require("../../common/guards/auth.guard");
const special_banners_service_1 = require("./special-banners.service");
const dto_1 = require("./dto");
let SpecialBannersController = class SpecialBannersController {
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
    async activePublic() {
        const rows = await this.service.getActivePublic();
        return rows.map((r) => this.toResponse(r));
    }
    async my(req) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        const rows = await this.service.findMyRequests(userId);
        return rows.map((r) => this.toResponse(r));
    }
    async create(req, dto, image) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        if (!image?.buffer) {
            throw new common_1.BadRequestException('Image file is required');
        }
        const row = await this.service.createRequest(userId, dto, image);
        const full = await this.service.adminFindOne(row.id);
        return this.toResponse(full);
    }
};
exports.SpecialBannersController = SpecialBannersController;
__decorate([
    (0, common_1.Get)('active'),
    (0, swagger_1.ApiOperation)({ summary: '[Public] Active special banners for homepage' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SpecialBannersController.prototype, "activePublic", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '[Auth] List my special banner requests' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SpecialBannersController.prototype, "my", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('image', {
        limits: { fileSize: 1024 * 1024 },
    })),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                title: { type: 'string', maxLength: 120 },
                description: { type: 'string', maxLength: 2000 },
                image: { type: 'string', format: 'binary' },
            },
            required: ['title', 'description', 'image'],
        },
    }),
    (0, swagger_1.ApiOperation)({ summary: '[Auth] Create special banner request (goes to admin approval)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.CreateSpecialBannerRequestDto, Object]),
    __metadata("design:returntype", Promise)
], SpecialBannersController.prototype, "create", null);
exports.SpecialBannersController = SpecialBannersController = __decorate([
    (0, swagger_1.ApiTags)('special-banners'),
    (0, common_1.Controller)('special-banners'),
    __metadata("design:paramtypes", [special_banners_service_1.SpecialBannersService])
], SpecialBannersController);
//# sourceMappingURL=special-banners.controller.js.map