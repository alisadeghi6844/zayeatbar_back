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
exports.AdminBillingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const admin_billing_service_1 = require("./admin-billing.service");
const banners_service_1 = require("./banner/banners.service");
const admin_billing_dto_1 = require("./dto/admin-billing.dto");
const global_free_access_dto_1 = require("./free-access/dto/global-free-access.dto");
const free_access_service_1 = require("./free-access/free-access.service");
const grant_feature_dto_1 = require("./feature/dto/grant-feature.dto");
const features_service_1 = require("./feature/features.service");
const create_payment_dto_1 = require("./payment/dto/create-payment.dto");
const payments_service_1 = require("./payment/payments.service");
const admin_create_subscription_dto_1 = require("./subscription/dto/admin-create-subscription.dto");
const subscriptions_service_1 = require("./subscription/subscriptions.service");
let AdminBillingController = class AdminBillingController {
    constructor(adminBillingService, subscriptionsService, featuresService, paymentsService, bannersService, freeAccessService) {
        this.adminBillingService = adminBillingService;
        this.subscriptionsService = subscriptionsService;
        this.featuresService = featuresService;
        this.paymentsService = paymentsService;
        this.bannersService = bannersService;
        this.freeAccessService = freeAccessService;
    }
    listSubscriptionPlans() {
        return this.adminBillingService.listSubscriptionPlans();
    }
    createSubscriptionPlan(dto) {
        return this.adminBillingService.createSubscriptionPlan(dto);
    }
    updateSubscriptionPlan(id, dto) {
        return this.adminBillingService.updateSubscriptionPlan(id, dto);
    }
    listFeaturePlans() {
        return this.adminBillingService.listFeaturePlans();
    }
    createFeaturePlan(dto) {
        return this.adminBillingService.createFeaturePlan(dto);
    }
    updateFeaturePlan(id, dto) {
        return this.adminBillingService.updateFeaturePlan(id, dto);
    }
    listDiscountCodes(_query) {
        return this.adminBillingService.listDiscountCodes();
    }
    createDiscountCode(dto) {
        return this.adminBillingService.createDiscountCode(dto);
    }
    updateDiscountCode(id, dto) {
        return this.adminBillingService.updateDiscountCode(id, dto);
    }
    assignDiscountCode(dto) {
        return this.adminBillingService.assignDiscountCode(dto);
    }
    getUserSubscriptions(userId) {
        return this.adminBillingService.listUserSubscriptions(userId);
    }
    updateUserSubscription(id, dto) {
        return this.adminBillingService.updateUserSubscription(id, dto);
    }
    getUserFeatures(userId) {
        return this.adminBillingService.listUserFeatures(userId);
    }
    getUserDiscountCodes(userId) {
        return this.adminBillingService.listUserDiscountCodes(userId);
    }
    rewardUser(dto) {
        return this.adminBillingService.rewardUser(dto);
    }
    grantSubscriptionFromPlan(dto) {
        return this.adminBillingService.grantSubscriptionFromPlan(dto);
    }
    grantFeatureFromPlan(dto) {
        return this.adminBillingService.grantFeatureFromPlan(dto);
    }
    listGlobalFreeAccessWindows() {
        return this.freeAccessService.listGlobalWindows();
    }
    createGlobalFreeAccessWindow(dto) {
        return this.freeAccessService.createGlobalWindow(dto);
    }
    updateGlobalFreeAccessWindow(id, dto) {
        return this.freeAccessService.updateGlobalWindow(id, dto);
    }
    grantSubscription(dto) {
        return this.subscriptionsService.createSubscription(dto.userId, dto.type, dto.durationDays);
    }
    grantFeature(dto) {
        return this.featuresService.grantFeatureFromAdminDto(dto);
    }
    createPayment(req, dto) {
        const adminId = req.user?.id;
        if (!adminId) {
            throw new common_1.UnauthorizedException();
        }
        if (!dto.userId) {
            throw new common_1.BadRequestException('userId is required');
        }
        return this.paymentsService.createPaymentRecord(dto, adminId, {
            allowUserIdOverride: true,
        });
    }
    chargePayment(id) {
        return this.paymentsService.chargeExisting(id);
    }
    async runExpirationJobs() {
        const [subscriptions, banners] = await Promise.all([
            this.subscriptionsService.expireSubscriptionsCron(),
            this.bannersService.expireBanners(),
        ]);
        return {
            subscriptionsDeactivated: subscriptions,
            bannersDeactivated: banners,
        };
    }
};
exports.AdminBillingController = AdminBillingController;
__decorate([
    (0, common_1.Get)('catalog/subscription-plans'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'List subscription plans (admin pricing catalog)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "listSubscriptionPlans", null);
__decorate([
    (0, common_1.Post)('catalog/subscription-plans'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create subscription plan' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminCreateSubscriptionPlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "createSubscriptionPlan", null);
__decorate([
    (0, common_1.Patch)('catalog/subscription-plans/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update subscription plan' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_billing_dto_1.AdminUpdateSubscriptionPlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "updateSubscriptionPlan", null);
__decorate([
    (0, common_1.Get)('catalog/feature-plans'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'List feature plans (admin pricing catalog)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "listFeaturePlans", null);
__decorate([
    (0, common_1.Post)('catalog/feature-plans'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create feature plan' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminCreateFeaturePlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "createFeaturePlan", null);
__decorate([
    (0, common_1.Patch)('catalog/feature-plans/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update feature plan' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_billing_dto_1.AdminUpdateFeaturePlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "updateFeaturePlan", null);
__decorate([
    (0, common_1.Get)('discount-codes'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'List discount codes (admin)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminBillingPageQueryDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "listDiscountCodes", null);
__decorate([
    (0, common_1.Post)('discount-codes'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create discount code' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminCreateDiscountCodeDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "createDiscountCode", null);
__decorate([
    (0, common_1.Patch)('discount-codes/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update discount code' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_billing_dto_1.AdminUpdateDiscountCodeDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "updateDiscountCode", null);
__decorate([
    (0, common_1.Post)('discount-codes/assign'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Assign discount code to a user' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminAssignDiscountCodeDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "assignDiscountCode", null);
__decorate([
    (0, common_1.Get)('users/:userId/subscriptions'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get subscription history of a user' }),
    __param(0, (0, common_1.Param)('userId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "getUserSubscriptions", null);
__decorate([
    (0, common_1.Patch)('users/subscriptions/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Edit a user subscription window/status' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_billing_dto_1.AdminUpdateUserSubscriptionDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "updateUserSubscription", null);
__decorate([
    (0, common_1.Get)('users/:userId/features'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get feature grants of a user' }),
    __param(0, (0, common_1.Param)('userId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "getUserFeatures", null);
__decorate([
    (0, common_1.Get)('users/:userId/discount-codes'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get assigned discount codes of a user' }),
    __param(0, (0, common_1.Param)('userId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "getUserDiscountCodes", null);
__decorate([
    (0, common_1.Post)('rewards'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Reward user with subscription/feature/discount in one call',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminRewardUserDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "rewardUser", null);
__decorate([
    (0, common_1.Post)('subscriptions/from-plan'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Grant subscription from a managed admin plan' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminGrantSubscriptionFromPlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "grantSubscriptionFromPlan", null);
__decorate([
    (0, common_1.Post)('features/from-plan'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Grant feature from a managed admin plan' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_billing_dto_1.AdminGrantFeatureFromPlanDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "grantFeatureFromPlan", null);
__decorate([
    (0, common_1.Get)('free-access/global'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'List global free-access windows for all users' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "listGlobalFreeAccessWindows", null);
__decorate([
    (0, common_1.Post)('free-access/global'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Create global free-access window (all users, time-based)',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [global_free_access_dto_1.CreateGlobalFreeAccessWindowDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "createGlobalFreeAccessWindow", null);
__decorate([
    (0, common_1.Patch)('free-access/global/:id'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update global free-access window' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, global_free_access_dto_1.UpdateGlobalFreeAccessWindowDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "updateGlobalFreeAccessWindow", null);
__decorate([
    (0, common_1.Post)('subscriptions'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Grant a subscription window without running a gateway charge',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_create_subscription_dto_1.AdminCreateSubscriptionDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "grantSubscription", null);
__decorate([
    (0, common_1.Post)('features/grant'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({ summary: 'Manually grant a feature entitlement' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [grant_feature_dto_1.GrantFeatureDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "grantFeature", null);
__decorate([
    (0, common_1.Post)('payments'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Create a payment record (e.g. reconciliation or external PSP callback)',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_payment_dto_1.CreatePaymentDto]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "createPayment", null);
__decorate([
    (0, common_1.Post)('payments/:id/charge'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Run the configured gateway against a pending payment',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBillingController.prototype, "chargePayment", null);
__decorate([
    (0, common_1.Post)('jobs/expire'),
    (0, admin_only_decorator_1.AdminOnly)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Deactivate expired subscriptions and banners (cron hook)',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminBillingController.prototype, "runExpirationJobs", null);
exports.AdminBillingController = AdminBillingController = __decorate([
    (0, swagger_1.ApiTags)('Admin — Billing'),
    (0, common_1.Controller)('admin/billing'),
    __metadata("design:paramtypes", [admin_billing_service_1.AdminBillingService,
        subscriptions_service_1.SubscriptionsService,
        features_service_1.FeaturesService,
        payments_service_1.PaymentsService,
        banners_service_1.BannersService,
        free_access_service_1.FreeAccessService])
], AdminBillingController);
//# sourceMappingURL=admin-billing.controller.js.map