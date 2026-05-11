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
exports.BillingCatalogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enums_1 = require("../../../common/enums");
const feature_plan_entity_1 = require("../feature/entities/feature-plan.entity");
const subscription_plan_entity_1 = require("../subscription/entities/subscription-plan.entity");
let BillingCatalogService = class BillingCatalogService {
    constructor(subscriptionPlanRepo, featurePlanRepo) {
        this.subscriptionPlanRepo = subscriptionPlanRepo;
        this.featurePlanRepo = featurePlanRepo;
    }
    async listActiveSubscriptionPlans() {
        const rows = await this.subscriptionPlanRepo.find({
            where: { isActive: true },
            order: { type: 'ASC', durationDays: 'ASC', createdAt: 'ASC' },
            take: 500,
        });
        return rows.map((row) => ({
            code: row.code,
            name: row.name,
            type: row.type,
            durationDays: row.durationDays,
            priceAmount: row.priceAmount,
        }));
    }
    async listActiveFeaturePlans() {
        const rows = await this.featurePlanRepo.find({
            where: { isActive: true },
            relations: { feature: true },
            order: { createdAt: 'ASC' },
            take: 500,
        });
        return rows.map((row) => ({
            code: row.code,
            name: row.name,
            featureCode: row.feature.code,
            featureName: row.feature.name,
            valueType: row.valueType,
            activationMode: this.toActivationMode(row.valueType),
            priceAmount: row.priceAmount,
            grantValueBoolean: row.grantValueBoolean,
            grantCount: row.grantCount,
            grantDurationDays: row.grantDurationDays,
        }));
    }
    toActivationMode(valueType) {
        switch (valueType) {
            case enums_1.FeatureValueType.BOOLEAN:
                return 'BOOLEAN_FLAG';
            case enums_1.FeatureValueType.COUNT:
                return 'USAGE_COUNT';
            case enums_1.FeatureValueType.DURATION:
                return 'TIME_WINDOW';
            default:
                return 'BOOLEAN_FLAG';
        }
    }
};
exports.BillingCatalogService = BillingCatalogService;
exports.BillingCatalogService = BillingCatalogService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_plan_entity_1.SubscriptionPlan)),
    __param(1, (0, typeorm_1.InjectRepository)(feature_plan_entity_1.FeaturePlan)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], BillingCatalogService);
//# sourceMappingURL=billing-catalog.service.js.map