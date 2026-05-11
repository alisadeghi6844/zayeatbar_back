"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("../auth/auth.module");
const admin_guard_1 = require("../../common/guards/admin.guard");
const listing_entity_1 = require("../listings/entities/listing.entity");
const billing_constants_1 = require("./billing.constants");
const billing_access_helper_1 = require("./billing-access.helper");
const admin_billing_controller_1 = require("./admin-billing.controller");
const admin_billing_service_1 = require("./admin-billing.service");
const billing_catalog_controller_1 = require("./catalog/billing-catalog.controller");
const billing_catalog_service_1 = require("./catalog/billing-catalog.service");
const banners_controller_1 = require("./banner/banners.controller");
const banners_service_1 = require("./banner/banners.service");
const banner_entity_1 = require("./banner/entities/banner.entity");
const features_controller_1 = require("./feature/features.controller");
const features_service_1 = require("./feature/features.service");
const feature_entity_1 = require("./feature/entities/feature.entity");
const feature_plan_entity_1 = require("./feature/entities/feature-plan.entity");
const user_feature_entity_1 = require("./feature/entities/user-feature.entity");
const free_access_service_1 = require("./free-access/free-access.service");
const global_free_access_window_entity_1 = require("./free-access/entities/global-free-access-window.entity");
const mock_payment_gateway_1 = require("./payment/gateways/mock-payment.gateway");
const discount_code_entity_1 = require("./payment/entities/discount-code.entity");
const payment_entity_1 = require("./payment/entities/payment.entity");
const user_discount_code_entity_1 = require("./payment/entities/user-discount-code.entity");
const payments_controller_1 = require("./payment/payments.controller");
const payments_service_1 = require("./payment/payments.service");
const subscriptions_controller_1 = require("./subscription/subscriptions.controller");
const subscriptions_service_1 = require("./subscription/subscriptions.service");
const subscription_plan_entity_1 = require("./subscription/entities/subscription-plan.entity");
const user_subscription_entity_1 = require("./subscription/entities/user-subscription.entity");
let BillingModule = class BillingModule {
};
exports.BillingModule = BillingModule;
exports.BillingModule = BillingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            typeorm_1.TypeOrmModule.forFeature([
                user_subscription_entity_1.UserSubscription,
                subscription_plan_entity_1.SubscriptionPlan,
                feature_entity_1.Feature,
                feature_plan_entity_1.FeaturePlan,
                user_feature_entity_1.UserFeature,
                payment_entity_1.Payment,
                discount_code_entity_1.DiscountCode,
                user_discount_code_entity_1.UserDiscountCode,
                global_free_access_window_entity_1.GlobalFreeAccessWindow,
                banner_entity_1.Banner,
                listing_entity_1.Listing,
            ]),
        ],
        controllers: [
            billing_catalog_controller_1.BillingCatalogController,
            subscriptions_controller_1.SubscriptionsController,
            features_controller_1.FeaturesController,
            payments_controller_1.PaymentsController,
            banners_controller_1.BannersController,
            admin_billing_controller_1.AdminBillingController,
        ],
        providers: [
            subscriptions_service_1.SubscriptionsService,
            features_service_1.FeaturesService,
            payments_service_1.PaymentsService,
            banners_service_1.BannersService,
            admin_billing_service_1.AdminBillingService,
            billing_catalog_service_1.BillingCatalogService,
            free_access_service_1.FreeAccessService,
            billing_access_helper_1.BillingAccessHelper,
            admin_guard_1.AdminGuard,
            { provide: billing_constants_1.PAYMENT_GATEWAY, useClass: mock_payment_gateway_1.MockPaymentGateway },
        ],
        exports: [
            typeorm_1.TypeOrmModule,
            subscriptions_service_1.SubscriptionsService,
            features_service_1.FeaturesService,
            payments_service_1.PaymentsService,
            banners_service_1.BannersService,
            billing_access_helper_1.BillingAccessHelper,
        ],
    })
], BillingModule);
//# sourceMappingURL=billing.module.js.map