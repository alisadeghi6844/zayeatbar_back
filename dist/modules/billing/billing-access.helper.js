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
exports.BillingAccessHelper = void 0;
const common_1 = require("@nestjs/common");
const free_access_service_1 = require("./free-access/free-access.service");
const features_service_1 = require("./feature/features.service");
const subscriptions_service_1 = require("./subscription/subscriptions.service");
let BillingAccessHelper = class BillingAccessHelper {
    constructor(featuresService, subscriptionsService, freeAccessService) {
        this.featuresService = featuresService;
        this.subscriptionsService = subscriptionsService;
        this.freeAccessService = freeAccessService;
    }
    async hasFeature(userId, code, listingId) {
        if (await this.freeAccessService.isGlobalFreeForFeatures()) {
            return true;
        }
        return this.featuresService.hasFeature(userId, code, listingId);
    }
    async hasSubscription(userId, type) {
        if (await this.freeAccessService.isGlobalFreeForSubscriptions()) {
            return true;
        }
        return this.subscriptionsService.hasActiveSubscription(userId, type);
    }
};
exports.BillingAccessHelper = BillingAccessHelper;
exports.BillingAccessHelper = BillingAccessHelper = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [features_service_1.FeaturesService,
        subscriptions_service_1.SubscriptionsService,
        free_access_service_1.FreeAccessService])
], BillingAccessHelper);
//# sourceMappingURL=billing-access.helper.js.map