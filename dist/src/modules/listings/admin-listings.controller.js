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
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const listings_service_1 = require("./listings.service");
const dto_1 = require("./dto");
let AdminListingsController = class AdminListingsController {
    listingsService;
    constructor(listingsService) {
        this.listingsService = listingsService;
    }
    async findAllForAdmin(query) {
        return this.listingsService.findAllForAdmin(query);
    }
    async findOneForAdmin(id) {
        return this.listingsService.findOneForAdmin(id);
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
};
exports.AdminListingsController = AdminListingsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all listings for admin (all statuses)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.ListingsQueryDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "findAllForAdmin", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get single listing (admin: full access to any listing)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "findOneForAdmin", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve listing by admin' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Edit listing by admin (all editable listing fields)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateListingDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "updateByAdmin", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject listing by admin (reason required)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.AdminRejectListingDto]),
    __metadata("design:returntype", Promise)
], AdminListingsController.prototype, "reject", null);
exports.AdminListingsController = AdminListingsController = __decorate([
    (0, swagger_1.ApiTags)('admin-listings'),
    (0, common_1.Controller)('admin/listings'),
    (0, admin_only_decorator_1.AdminOnly)(),
    __metadata("design:paramtypes", [listings_service_1.ListingsService])
], AdminListingsController);
//# sourceMappingURL=admin-listings.controller.js.map