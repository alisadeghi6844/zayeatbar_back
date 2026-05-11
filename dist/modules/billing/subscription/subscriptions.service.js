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
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enums_1 = require("../../../common/enums");
const payments_service_1 = require("../payment/payments.service");
const free_access_service_1 = require("../free-access/free-access.service");
const user_subscription_entity_1 = require("./entities/user-subscription.entity");
let SubscriptionsService = class SubscriptionsService {
    constructor(repo, dataSource, paymentsService, freeAccessService) {
        this.repo = repo;
        this.dataSource = dataSource;
        this.paymentsService = paymentsService;
        this.freeAccessService = freeAccessService;
    }
    async createSubscription(userId, type, durationDays) {
        const startAt = new Date();
        const endAt = new Date(startAt);
        endAt.setUTCDate(endAt.getUTCDate() + durationDays);
        return this.dataSource.transaction(async (em) => {
            const subRepo = em.getRepository(user_subscription_entity_1.UserSubscription);
            await subRepo.update({ userId, type, isActive: true }, { isActive: false });
            const row = subRepo.create({
                userId,
                type,
                startAt,
                endAt,
                isActive: true,
            });
            return subRepo.save(row);
        });
    }
    async purchase(userId, dto) {
        const isFreeWindow = await this.freeAccessService.isGlobalFreeForSubscriptions();
        if (isFreeWindow) {
            return this.createSubscription(userId, dto.type, dto.durationDays);
        }
        const payment = await this.paymentsService.createAndCharge({
            userId,
            amount: dto.amount,
            type: enums_1.PaymentType.SUBSCRIPTION,
        });
        if (payment.status !== enums_1.PaymentStatus.SUCCESS) {
            throw new common_1.BadRequestException('Payment was not successful');
        }
        return this.createSubscription(userId, dto.type, dto.durationDays);
    }
    async hasActiveSubscription(userId, type) {
        const now = new Date();
        const cnt = await this.repo
            .createQueryBuilder('s')
            .where('s.userId = :userId', { userId })
            .andWhere('s.type = :type', { type })
            .andWhere('s.isActive = :active', { active: true })
            .andWhere('s.endAt > :now', { now })
            .getCount();
        return cnt > 0;
    }
    async getActiveSubscriptions(userId) {
        const now = new Date();
        return this.repo.find({
            where: {
                userId,
                isActive: true,
                endAt: (0, typeorm_2.MoreThan)(now),
            },
            order: { endAt: 'DESC' },
        });
    }
    async getSubscriptionHistory(userId) {
        return this.repo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 100,
        });
    }
    async expireSubscriptionsCron() {
        const result = await this.repo
            .createQueryBuilder()
            .update(user_subscription_entity_1.UserSubscription)
            .set({ isActive: false })
            .where('"isActive" = :active', { active: true })
            .andWhere('"endAt" < :now', { now: new Date() })
            .execute();
        return result.affected ?? 0;
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_subscription_entity_1.UserSubscription)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource,
        payments_service_1.PaymentsService,
        free_access_service_1.FreeAccessService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map