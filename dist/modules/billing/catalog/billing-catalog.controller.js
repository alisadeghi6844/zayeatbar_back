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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingCatalogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const billing_catalog_service_1 = require("./billing-catalog.service");
let BillingCatalogController = class BillingCatalogController {
    constructor(billingCatalogService) {
        this.billingCatalogService = billingCatalogService;
    }
    listSubscriptionPlans() {
        return this.billingCatalogService.listActiveSubscriptionPlans();
    }
    listFeaturePlans() {
        return this.billingCatalogService.listActiveFeaturePlans();
    }
};
exports.BillingCatalogController = BillingCatalogController;
__decorate([
    (0, common_1.Get)('subscription-plans'),
    (0, swagger_1.ApiOperation)({
        summary: 'List active subscription plans for storefront (currently LISTING and TRADING)',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BillingCatalogController.prototype, "listSubscriptionPlans", null);
__decorate([
    (0, common_1.Get)('feature-plans'),
    (0, swagger_1.ApiOperation)({
        summary: 'List active feature plans with activation model (time-window/count/boolean)',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BillingCatalogController.prototype, "listFeaturePlans", null);
exports.BillingCatalogController = BillingCatalogController = __decorate([
    (0, swagger_1.ApiTags)('Billing — Catalog'),
    (0, common_1.Controller)('billing/catalog'),
    __metadata("design:paramtypes", [billing_catalog_service_1.BillingCatalogService])
], BillingCatalogController);
//# sourceMappingURL=billing-catalog.controller.js.map