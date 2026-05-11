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
exports.AdminBillingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enums_1 = require("../../common/enums");
const features_service_1 = require("./feature/features.service");
const feature_plan_entity_1 = require("./feature/entities/feature-plan.entity");
const feature_entity_1 = require("./feature/entities/feature.entity");
const discount_code_entity_1 = require("./payment/entities/discount-code.entity");
const user_discount_code_entity_1 = require("./payment/entities/user-discount-code.entity");
const subscription_plan_entity_1 = require("./subscription/entities/subscription-plan.entity");
const user_subscription_entity_1 = require("./subscription/entities/user-subscription.entity");
const subscriptions_service_1 = require("./subscription/subscriptions.service");
let AdminBillingService = class AdminBillingService {
    constructor(subscriptionPlanRepo, featurePlanRepo, discountCodeRepo, userDiscountCodeRepo, userSubscriptionRepo, featureRepo, subscriptionsService, featuresService) {
        this.subscriptionPlanRepo = subscriptionPlanRepo;
        this.featurePlanRepo = featurePlanRepo;
        this.discountCodeRepo = discountCodeRepo;
        this.userDiscountCodeRepo = userDiscountCodeRepo;
        this.userSubscriptionRepo = userSubscriptionRepo;
        this.featureRepo = featureRepo;
        this.subscriptionsService = subscriptionsService;
        this.featuresService = featuresService;
    }
    normalizeCode(code) {
        return code.trim().toUpperCase();
    }
    parseDate(value) {
        if (!value?.trim())
            return null;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid date value');
        }
        return date;
    }
    async createSubscriptionPlan(dto) {
        const code = this.normalizeCode(dto.code);
        const exists = await this.subscriptionPlanRepo.exists({ where: { code } });
        if (exists) {
            throw new common_1.BadRequestException('Subscription plan code already exists');
        }
        const row = this.subscriptionPlanRepo.create({
            code,
            name: dto.name.trim(),
            type: dto.type,
            durationDays: dto.durationDays,
            priceAmount: dto.priceAmount,
            isActive: dto.isActive ?? true,
        });
        return this.subscriptionPlanRepo.save(row);
    }
    listSubscriptionPlans() {
        return this.subscriptionPlanRepo.find({
            order: { createdAt: 'DESC' },
            take: 500,
        });
    }
    async updateSubscriptionPlan(id, dto) {
        const current = await this.subscriptionPlanRepo.findOne({ where: { id } });
        if (!current)
            throw new common_1.NotFoundException('Subscription plan not found');
        Object.assign(current, {
            name: dto.name?.trim() ?? current.name,
            durationDays: dto.durationDays ?? current.durationDays,
            priceAmount: dto.priceAmount ?? current.priceAmount,
            isActive: dto.isActive ?? current.isActive,
        });
        return this.subscriptionPlanRepo.save(current);
    }
    async createFeaturePlan(dto) {
        const code = this.normalizeCode(dto.code);
        const exists = await this.featurePlanRepo.exists({ where: { code } });
        if (exists) {
            throw new common_1.BadRequestException('Feature plan code already exists');
        }
        const feature = await this.featureRepo.findOne({ where: { id: dto.featureId } });
        if (!feature)
            throw new common_1.NotFoundException('Feature not found');
        if (feature.valueType !== dto.valueType) {
            throw new common_1.BadRequestException('Feature valueType and plan valueType must match');
        }
        if (dto.valueType === enums_1.FeatureValueType.BOOLEAN && dto.grantValueBoolean === undefined) {
            throw new common_1.BadRequestException('grantValueBoolean is required for BOOLEAN');
        }
        if (dto.valueType === enums_1.FeatureValueType.COUNT && !dto.grantCount) {
            throw new common_1.BadRequestException('grantCount is required for COUNT');
        }
        if (dto.valueType === enums_1.FeatureValueType.DURATION && !dto.grantDurationDays) {
            throw new common_1.BadRequestException('grantDurationDays is required for DURATION');
        }
        const row = this.featurePlanRepo.create({
            code,
            name: dto.name.trim(),
            featureId: dto.featureId,
            valueType: dto.valueType,
            grantValueBoolean: dto.grantValueBoolean ?? null,
            grantCount: dto.grantCount ?? null,
            grantDurationDays: dto.grantDurationDays ?? null,
            priceAmount: dto.priceAmount,
            isActive: dto.isActive ?? true,
        });
        return this.featurePlanRepo.save(row);
    }
    listFeaturePlans() {
        return this.featurePlanRepo.find({
            relations: { feature: true },
            order: { createdAt: 'DESC' },
            take: 500,
        });
    }
    async updateFeaturePlan(id, dto) {
        const current = await this.featurePlanRepo.findOne({ where: { id } });
        if (!current)
            throw new common_1.NotFoundException('Feature plan not found');
        Object.assign(current, {
            name: dto.name?.trim() ?? current.name,
            grantValueBoolean: dto.grantValueBoolean !== undefined
                ? dto.grantValueBoolean
                : current.grantValueBoolean,
            grantCount: dto.grantCount ?? current.grantCount,
            grantDurationDays: dto.grantDurationDays ?? current.grantDurationDays,
            priceAmount: dto.priceAmount ?? current.priceAmount,
            isActive: dto.isActive ?? current.isActive,
        });
        return this.featurePlanRepo.save(current);
    }
    async createDiscountCode(dto) {
        const code = this.normalizeCode(dto.code);
        const exists = await this.discountCodeRepo.exists({ where: { code } });
        if (exists)
            throw new common_1.BadRequestException('Discount code already exists');
        if (dto.type === enums_1.DiscountType.PERCENT && dto.value > 100) {
            throw new common_1.BadRequestException('Percent discount cannot exceed 100');
        }
        const startsAt = this.parseDate(dto.startsAt);
        const endsAt = this.parseDate(dto.endsAt);
        if (startsAt && endsAt && startsAt >= endsAt) {
            throw new common_1.BadRequestException('startsAt must be before endsAt');
        }
        const row = this.discountCodeRepo.create({
            code,
            name: dto.name.trim(),
            type: dto.type,
            value: dto.value,
            target: dto.target,
            startsAt,
            endsAt,
            maxTotalUses: dto.maxTotalUses ?? null,
            maxUsesPerUser: dto.maxUsesPerUser ?? null,
            isActive: dto.isActive ?? true,
        });
        return this.discountCodeRepo.save(row);
    }
    listDiscountCodes() {
        return this.discountCodeRepo.find({
            order: { createdAt: 'DESC' },
            take: 500,
        });
    }
    async updateDiscountCode(id, dto) {
        const current = await this.discountCodeRepo.findOne({ where: { id } });
        if (!current)
            throw new common_1.NotFoundException('Discount code not found');
        if (current.type === enums_1.DiscountType.PERCENT &&
            dto.value !== undefined &&
            dto.value > 100) {
            throw new common_1.BadRequestException('Percent discount cannot exceed 100');
        }
        const startsAt = dto.startsAt !== undefined ? this.parseDate(dto.startsAt) : current.startsAt;
        const endsAt = dto.endsAt !== undefined ? this.parseDate(dto.endsAt) : current.endsAt;
        if (startsAt && endsAt && startsAt >= endsAt) {
            throw new common_1.BadRequestException('startsAt must be before endsAt');
        }
        Object.assign(current, {
            name: dto.name?.trim() ?? current.name,
            value: dto.value ?? current.value,
            startsAt,
            endsAt,
            maxTotalUses: dto.maxTotalUses ?? current.maxTotalUses,
            maxUsesPerUser: dto.maxUsesPerUser ?? current.maxUsesPerUser,
            isActive: dto.isActive ?? current.isActive,
        });
        return this.discountCodeRepo.save(current);
    }
    async assignDiscountCode(dto) {
        const code = this.normalizeCode(dto.code);
        const discount = await this.discountCodeRepo.findOne({ where: { code } });
        if (!discount)
            throw new common_1.NotFoundException('Discount code not found');
        const row = this.userDiscountCodeRepo.create({
            userId: dto.userId,
            discountCodeId: discount.id,
            assignedAt: new Date(),
            useCount: 0,
            isActive: true,
            note: dto.note?.trim() || null,
        });
        return this.userDiscountCodeRepo.save(row);
    }
    listUserDiscountCodes(userId) {
        return this.userDiscountCodeRepo.find({
            where: { userId },
            relations: { discountCode: true },
            order: { createdAt: 'DESC' },
            take: 200,
        });
    }
    async grantSubscriptionFromPlan(dto) {
        const code = this.normalizeCode(dto.planCode);
        const plan = await this.subscriptionPlanRepo.findOne({
            where: { code, isActive: true },
        });
        if (!plan)
            throw new common_1.NotFoundException('Active subscription plan not found');
        return this.subscriptionsService.createSubscription(dto.userId, plan.type, plan.durationDays);
    }
    async grantFeatureFromPlan(dto) {
        const code = this.normalizeCode(dto.planCode);
        const plan = await this.featurePlanRepo.findOne({
            where: { code, isActive: true },
            relations: { feature: true },
        });
        if (!plan)
            throw new common_1.NotFoundException('Active feature plan not found');
        return this.featuresService.grantFeature(dto.userId, plan.feature.code, {
            listingId: dto.listingId ?? null,
            valueBoolean: plan.grantValueBoolean ?? undefined,
            remainingCount: plan.grantCount ?? undefined,
            durationDays: plan.grantDurationDays ?? undefined,
        });
    }
    listUserSubscriptions(userId) {
        return this.userSubscriptionRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 200,
        });
    }
    async updateUserSubscription(id, dto) {
        const row = await this.userSubscriptionRepo.findOne({ where: { id } });
        if (!row)
            throw new common_1.NotFoundException('User subscription not found');
        if (dto.startAt !== undefined) {
            row.startAt = this.parseDate(dto.startAt) ?? row.startAt;
        }
        if (dto.endAt !== undefined) {
            const endAt = this.parseDate(dto.endAt);
            if (!endAt)
                throw new common_1.BadRequestException('endAt is required');
            row.endAt = endAt;
        }
        if (dto.isActive !== undefined) {
            row.isActive = dto.isActive;
        }
        if (row.startAt >= row.endAt) {
            throw new common_1.BadRequestException('startAt must be before endAt');
        }
        return this.userSubscriptionRepo.save(row);
    }
    listUserFeatures(userId) {
        return this.featuresService.getUserFeatures(userId);
    }
    async rewardUser(dto) {
        const result = { userId: dto.userId };
        if (dto.subscriptionPlanCode) {
            result.subscription = await this.grantSubscriptionFromPlan({
                userId: dto.userId,
                planCode: dto.subscriptionPlanCode,
            });
        }
        if (dto.featurePlanCode) {
            result.feature = await this.grantFeatureFromPlan({
                userId: dto.userId,
                planCode: dto.featurePlanCode,
                listingId: dto.listingId,
            });
        }
        if (dto.discountCode) {
            result.discount = await this.assignDiscountCode({
                userId: dto.userId,
                code: dto.discountCode,
                note: dto.note,
            });
        }
        if (Object.keys(result).length === 1) {
            throw new common_1.BadRequestException('At least one reward item is required (subscription, feature, or discount)');
        }
        return result;
    }
};
exports.AdminBillingService = AdminBillingService;
exports.AdminBillingService = AdminBillingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_plan_entity_1.SubscriptionPlan)),
    __param(1, (0, typeorm_1.InjectRepository)(feature_plan_entity_1.FeaturePlan)),
    __param(2, (0, typeorm_1.InjectRepository)(discount_code_entity_1.DiscountCode)),
    __param(3, (0, typeorm_1.InjectRepository)(user_discount_code_entity_1.UserDiscountCode)),
    __param(4, (0, typeorm_1.InjectRepository)(user_subscription_entity_1.UserSubscription)),
    __param(5, (0, typeorm_1.InjectRepository)(feature_entity_1.Feature)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        subscriptions_service_1.SubscriptionsService,
        features_service_1.FeaturesService])
], AdminBillingService);
//# sourceMappingURL=admin-billing.service.js.map