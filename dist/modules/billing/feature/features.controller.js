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
exports.FeaturesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_guard_1 = require("../../../common/guards/auth.guard");
const consume_feature_dto_1 = require("./dto/consume-feature.dto");
const purchase_feature_dto_1 = require("./dto/purchase-feature.dto");
const features_service_1 = require("./features.service");
let FeaturesController = class FeaturesController {
    constructor(featuresService) {
        this.featuresService = featuresService;
    }
    getMine(req) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        return this.featuresService.getUserFeatures(userId);
    }
    purchase(req, dto) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        return this.featuresService.purchase(userId, dto);
    }
    consume(req, code, dto) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        return this.featuresService.consumeFeature(userId, code, dto.amount ?? 1, dto.listingId);
    }
};
exports.FeaturesController = FeaturesController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Feature grants for the authenticated user' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FeaturesController.prototype, "getMine", null);
__decorate([
    (0, common_1.Post)('purchase'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Pay then grant a feature entitlement' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, purchase_feature_dto_1.PurchaseFeatureDto]),
    __metadata("design:returntype", void 0)
], FeaturesController.prototype, "purchase", null);
__decorate([
    (0, common_1.Post)(':code/consume'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Consume COUNT credits for a feature code' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('code')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, consume_feature_dto_1.ConsumeFeatureDto]),
    __metadata("design:returntype", void 0)
], FeaturesController.prototype, "consume", null);
exports.FeaturesController = FeaturesController = __decorate([
    (0, swagger_1.ApiTags)('Billing — Features'),
    (0, common_1.Controller)('billing/features'),
    __metadata("design:paramtypes", [features_service_1.FeaturesService])
], FeaturesController);
//# sourceMappingURL=features.controller.js.map