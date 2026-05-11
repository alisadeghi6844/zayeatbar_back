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
exports.FeaturesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enums_1 = require("../../../common/enums");
const listing_entity_1 = require("../../listings/entities/listing.entity");
const payments_service_1 = require("../payment/payments.service");
const free_access_service_1 = require("../free-access/free-access.service");
const feature_entity_1 = require("./entities/feature.entity");
const user_feature_entity_1 = require("./entities/user-feature.entity");
let FeaturesService = class FeaturesService {
    constructor(userFeatureRepo, featureRepo, listingRepo, dataSource, paymentsService, freeAccessService) {
        this.userFeatureRepo = userFeatureRepo;
        this.featureRepo = featureRepo;
        this.listingRepo = listingRepo;
        this.dataSource = dataSource;
        this.paymentsService = paymentsService;
        this.freeAccessService = freeAccessService;
    }
    async resolveFeature(code) {
        const feature = await this.featureRepo.findOne({ where: { code } });
        if (!feature) {
            throw new common_1.NotFoundException(`Unknown feature: ${code}`);
        }
        return feature;
    }
    async assertListingOwned(userId, listingId) {
        const listing = await this.listingRepo.findOne({
            where: { id: listingId, ownerId: userId },
            select: ['id'],
        });
        if (!listing) {
            throw new common_1.ForbiddenException('Listing not found or not owned by user');
        }
    }
    buildValidityWhere(qb, now) {
        qb.andWhere(new typeorm_2.Brackets((w) => {
            w.where('(f."valueType" = :boolT AND uf."valueBoolean" = true)', {
                boolT: enums_1.FeatureValueType.BOOLEAN,
            })
                .orWhere('(f."valueType" = :cntT AND COALESCE(uf."remainingCount", 0) > 0)', { cntT: enums_1.FeatureValueType.COUNT })
                .orWhere('(f."valueType" = :durT AND uf."endAt" IS NOT NULL AND uf."endAt" > :now AND (uf."startAt" IS NULL OR uf."startAt" <= :now))', { durT: enums_1.FeatureValueType.DURATION, now });
        }));
    }
    async grantFeature(userId, featureCode, payload) {
        const feature = await this.resolveFeature(featureCode);
        if (payload.listingId) {
            await this.assertListingOwned(userId, payload.listingId);
        }
        const row = this.userFeatureRepo.create({
            userId,
            featureId: feature.id,
            listingId: payload.listingId ?? null,
            valueBoolean: null,
            remainingCount: null,
            startAt: null,
            endAt: null,
        });
        switch (feature.valueType) {
            case enums_1.FeatureValueType.BOOLEAN: {
                if (payload.valueBoolean !== true && payload.valueBoolean !== false) {
                    throw new common_1.BadRequestException('valueBoolean is required for BOOLEAN features');
                }
                row.valueBoolean = payload.valueBoolean;
                break;
            }
            case enums_1.FeatureValueType.COUNT: {
                const count = payload.remainingCount;
                if (count === undefined || count === null || count < 1) {
                    throw new common_1.BadRequestException('remainingCount must be >= 1 for COUNT features');
                }
                row.remainingCount = count;
                break;
            }
            case enums_1.FeatureValueType.DURATION: {
                let startAt = payload.startAt ?? null;
                let endAt = payload.endAt ?? null;
                if (payload.durationDays !== undefined &&
                    payload.durationDays !== null) {
                    startAt = new Date();
                    endAt = new Date(startAt);
                    endAt.setUTCDate(endAt.getUTCDate() + payload.durationDays);
                }
                if (!endAt) {
                    throw new common_1.BadRequestException('endAt or durationDays is required for DURATION features');
                }
                row.startAt = startAt;
                row.endAt = endAt;
                break;
            }
            default:
                throw new common_1.BadRequestException('Unsupported feature value type');
        }
        return this.userFeatureRepo.save(row);
    }
    async grantFeatureFromAdminDto(dto) {
        const payload = {
            listingId: dto.listingId ?? null,
            valueBoolean: dto.valueBoolean,
            remainingCount: dto.remainingCount,
            durationDays: dto.durationDays,
            startAt: dto.startAt ? new Date(dto.startAt) : undefined,
            endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        };
        return this.grantFeature(dto.userId, dto.featureCode, payload);
    }
    async purchase(userId, dto) {
        const isFreeWindow = await this.freeAccessService.isGlobalFreeForFeatures();
        const feature = await this.resolveFeature(dto.featureCode);
        if (dto.listingId) {
            await this.assertListingOwned(userId, dto.listingId);
        }
        if (!isFreeWindow) {
            const payment = await this.paymentsService.createAndCharge({
                userId,
                amount: dto.amount,
                type: enums_1.PaymentType.FEATURE,
            });
            if (payment.status !== enums_1.PaymentStatus.SUCCESS) {
                throw new common_1.BadRequestException('Payment was not successful');
            }
        }
        const payload = {
            listingId: dto.listingId ?? null,
        };
        switch (feature.valueType) {
            case enums_1.FeatureValueType.BOOLEAN:
                payload.valueBoolean = dto.valueBoolean ?? true;
                break;
            case enums_1.FeatureValueType.COUNT:
                if (dto.count === undefined) {
                    throw new common_1.BadRequestException('count is required for COUNT feature purchase');
                }
                payload.remainingCount = dto.count;
                break;
            case enums_1.FeatureValueType.DURATION:
                if (dto.durationDays === undefined) {
                    throw new common_1.BadRequestException('durationDays is required for DURATION feature purchase');
                }
                payload.durationDays = dto.durationDays;
                break;
            default:
                throw new common_1.BadRequestException('Unsupported feature value type');
        }
        return this.grantFeature(userId, dto.featureCode, payload);
    }
    async hasFeature(userId, featureCode, listingId) {
        const feature = await this.featureRepo.findOne({
            where: { code: featureCode },
        });
        if (!feature) {
            return false;
        }
        const now = new Date();
        const qb = this.userFeatureRepo
            .createQueryBuilder('uf')
            .innerJoin('uf.feature', 'f')
            .where('uf.userId = :userId', { userId })
            .andWhere('f.id = :featureId', { featureId: feature.id });
        if (listingId !== undefined) {
            qb.andWhere('uf.listingId = :listingId', { listingId });
        }
        else {
            qb.andWhere('uf.listingId IS NULL');
        }
        this.buildValidityWhere(qb, now);
        qb.orderBy('uf.endAt', 'DESC', 'NULLS LAST')
            .addOrderBy('uf.remainingCount', 'DESC')
            .addOrderBy('uf.createdAt', 'DESC')
            .take(1);
        const found = await qb.getOne();
        return !!found;
    }
    async consumeFeature(userId, featureCode, amount = 1, listingId) {
        if (amount < 1) {
            throw new common_1.BadRequestException('amount must be >= 1');
        }
        const feature = await this.resolveFeature(featureCode);
        if (feature.valueType !== enums_1.FeatureValueType.COUNT) {
            throw new common_1.BadRequestException('consumeFeature applies only to COUNT features');
        }
        return this.dataSource.transaction(async (em) => {
            const qb = em
                .createQueryBuilder(user_feature_entity_1.UserFeature, 'uf')
                .innerJoinAndSelect('uf.feature', 'f')
                .setLock('pessimistic_write')
                .where('uf.userId = :userId', { userId })
                .andWhere('f.id = :featureId', { featureId: feature.id })
                .andWhere('f.valueType = :cnt', { cnt: enums_1.FeatureValueType.COUNT })
                .andWhere('COALESCE(uf.remainingCount, 0) >= :amount', { amount });
            if (listingId !== undefined) {
                qb.andWhere('uf.listingId = :listingId', { listingId });
            }
            else {
                qb.andWhere('uf.listingId IS NULL');
            }
            qb.orderBy('uf.createdAt', 'ASC');
            const row = await qb.getOne();
            if (!row) {
                throw new common_1.BadRequestException('No consumable feature credits found');
            }
            row.remainingCount = (row.remainingCount ?? 0) - amount;
            return em.save(user_feature_entity_1.UserFeature, row);
        });
    }
    async getUserFeatures(userId) {
        return this.userFeatureRepo.find({
            where: { userId },
            relations: { feature: true },
            order: { createdAt: 'DESC' },
            take: 200,
        });
    }
};
exports.FeaturesService = FeaturesService;
exports.FeaturesService = FeaturesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_feature_entity_1.UserFeature)),
    __param(1, (0, typeorm_1.InjectRepository)(feature_entity_1.Feature)),
    __param(2, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        payments_service_1.PaymentsService,
        free_access_service_1.FreeAccessService])
], FeaturesService);
//# sourceMappingURL=features.service.js.map