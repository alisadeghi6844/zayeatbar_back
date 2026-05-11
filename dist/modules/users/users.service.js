"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const enums_1 = require("../../common/enums");
const user_entity_1 = require("./entities/user.entity");
const entities_1 = require("../files/entities");
const category_entity_1 = require("../category/entities/category.entity");
const feature_plan_entity_1 = require("../billing/feature/entities/feature-plan.entity");
const user_feature_entity_1 = require("../billing/feature/entities/user-feature.entity");
const subscription_plan_entity_1 = require("../billing/subscription/entities/subscription-plan.entity");
const user_subscription_entity_1 = require("../billing/subscription/entities/user-subscription.entity");
const category_service_1 = require("../category/category.service");
const location_service_1 = require("../location/location.service");
let UsersService = class UsersService {
    constructor(userRepository, storedFileRepository, subscriptionPlanRepository, featurePlanRepository, userSubscriptionRepository, userFeatureRepository, categoryRepository, categoryService, locationService) {
        this.userRepository = userRepository;
        this.storedFileRepository = storedFileRepository;
        this.subscriptionPlanRepository = subscriptionPlanRepository;
        this.featurePlanRepository = featurePlanRepository;
        this.userSubscriptionRepository = userSubscriptionRepository;
        this.userFeatureRepository = userFeatureRepository;
        this.categoryRepository = categoryRepository;
        this.categoryService = categoryService;
        this.locationService = locationService;
    }
    async create(createUserDto) {
        const existing = await this.userRepository.findOne({
            where: { phone: createUserDto.phone },
        });
        if (existing) {
            throw new common_1.ConflictException('User with this phone already exists');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        const { password, ...rest } = createUserDto;
        void password;
        const user = this.userRepository.create({
            ...rest,
            password: hashedPassword,
        });
        return this.userRepository.save(user);
    }
    async findAll(paginationDto, search, userType) {
        const page = paginationDto.page ?? 1;
        const limit = paginationDto.limit ?? 10;
        const skip = (page - 1) * limit;
        const qb = this.userRepository.createQueryBuilder('user');
        if (search?.trim()) {
            const term = `%${search.trim()}%`;
            qb.andWhere('(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term)', { term });
        }
        if (userType?.trim()) {
            qb.andWhere('user.userType = :userType', { userType: userType.trim() });
        }
        qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            total,
            page,
            limit,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        };
    }
    async findBuyers(paginationDto, search) {
        return this.findUsersByMarketSide([enums_1.UserMarketSide.BUYER, enums_1.UserMarketSide.BOTH], paginationDto, search);
    }
    async findSellers(paginationDto, search) {
        return this.findUsersByMarketSide([enums_1.UserMarketSide.SELLER, enums_1.UserMarketSide.BOTH], paginationDto, search);
    }
    async findUsersByMarketSide(sides, paginationDto, search) {
        const page = paginationDto.page ?? 1;
        const limit = paginationDto.limit ?? 10;
        const skip = (page - 1) * limit;
        const qb = this.userRepository.createQueryBuilder('user');
        qb.leftJoinAndSelect('user.avatarFile', 'avatarFile');
        qb.andWhere('user.marketSide IS NOT NULL');
        qb.andWhere('user.marketSide IN (:...sides)', { sides });
        qb.andWhere('user.isActive = :isActive', { isActive: true });
        qb.andWhere('user.isBanned = :isBanned', { isBanned: false });
        if (search?.trim()) {
            const term = `%${search.trim()}%`;
            qb.andWhere('(user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)', { term });
        }
        qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            data: data.map((u) => {
                const withPath = this.withAvatarPath(u);
                return Object.assign(withPath, {
                    provinceName: this.resolveGeographyLabel(withPath.province, (id) => this.locationService.getProvinceName(id)),
                    cityName: this.resolveGeographyLabel(withPath.city, (id) => this.locationService.getCityName(id)),
                });
            }),
            total,
            page,
            limit,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        };
    }
    async findOne(id) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findOnePublicProfile(id) {
        const user = await this.userRepository.findOne({
            where: { id, isActive: true, isBanned: false },
            relations: ['avatarFile'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.businessCategoryIds && user.businessCategoryIds.length > 0) {
            const categories = await this.categoryRepository.findBy({
                id: (0, typeorm_2.In)(user.businessCategoryIds),
            });
            user.businessCategoryIds = categories.map((cat) => ({
                id: cat.id,
                name: cat.name,
            }));
        }
        const withPath = this.withAvatarPath(user);
        return Object.assign(withPath, {
            provinceName: this.resolveGeographyLabel(withPath.province, (pid) => this.locationService.getProvinceName(pid)),
            cityName: this.resolveGeographyLabel(withPath.city, (cid) => this.locationService.getCityName(cid)),
        });
    }
    async findByPhone(phone) {
        const user = await this.userRepository.findOne({ where: { phone } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findMe(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['avatarFile'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.businessCategoryIds && user.businessCategoryIds.length > 0) {
            const categories = await this.categoryRepository.findBy({
                id: (0, typeorm_2.In)(user.businessCategoryIds),
            });
            user.businessCategoryIds = categories.map((cat) => ({
                id: cat.id,
                name: cat.name,
            }));
        }
        return this.withAvatarPath(user);
    }
    async updateMyAvatar(userId, file) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const uploadsRoot = (0, path_1.join)(process.cwd(), 'uploads', 'avatars');
        await (0, promises_1.mkdir)(uploadsRoot, { recursive: true });
        const fileName = `${Date.now()}-${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(file.originalname)}`;
        const diskPath = (0, path_1.join)(uploadsRoot, fileName);
        await (0, promises_1.writeFile)(diskPath, file.buffer);
        const savedFile = await this.storedFileRepository.save(this.storedFileRepository.create({
            originalName: file.originalname,
            fileName,
            mimeType: file.mimetype,
            size: file.size,
            diskPath,
            publicPath: `/uploads/avatars/${fileName}`,
            bucket: 'avatars',
        }));
        await this.userRepository.update(userId, { avatarFileId: savedFile.id });
        return this.findMe(userId);
    }
    async removeMyAvatar(userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.avatarFileId) {
            await this.storedFileRepository.delete(user.avatarFileId);
            await this.userRepository.update(userId, { avatarFileId: null });
        }
        return this.findMe(userId);
    }
    async updateMe(userId, updateMeDto) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (updateMeDto.nationalCode) {
            const existingWithNationalCode = await this.userRepository.findOne({
                where: { nationalCode: updateMeDto.nationalCode },
            });
            if (existingWithNationalCode && existingWithNationalCode.id !== userId) {
                throw new common_1.ConflictException('User with this national code already exists');
            }
        }
        const nextMarketSide = updateMeDto.marketSide ?? user.marketSide;
        if ((nextMarketSide === enums_1.UserMarketSide.SELLER || nextMarketSide === enums_1.UserMarketSide.BOTH) &&
            (!updateMeDto.businessCategoryIds || updateMeDto.businessCategoryIds.length === 0)) {
            const currentHasCategories = user.businessCategoryIds && user.businessCategoryIds.length > 0;
            if (!currentHasCategories) {
                throw new common_1.BadRequestException('Business categories are required when marketSide is SELLER or BOTH');
            }
        }
        if (updateMeDto.businessCategoryIds && updateMeDto.businessCategoryIds.length > 0) {
            const areValid = await this.categoryService.areValidParentCategories(updateMeDto.businessCategoryIds);
            if (!areValid) {
                throw new common_1.BadRequestException('businessCategoryIds must contain only parent (top-level) category IDs');
            }
        }
        const payload = {};
        if (updateMeDto.firstName !== undefined)
            payload.firstName = updateMeDto.firstName;
        if (updateMeDto.lastName !== undefined)
            payload.lastName = updateMeDto.lastName;
        if (updateMeDto.province !== undefined)
            payload.province = updateMeDto.province;
        if (updateMeDto.city !== undefined)
            payload.city = updateMeDto.city;
        if (updateMeDto.nationalCode !== undefined)
            payload.nationalCode = updateMeDto.nationalCode;
        if (updateMeDto.userType !== undefined)
            payload.userType = updateMeDto.userType;
        if (updateMeDto.companyName !== undefined)
            payload.companyName = updateMeDto.companyName;
        if (updateMeDto.companyNationalId !== undefined)
            payload.companyNationalId = updateMeDto.companyNationalId;
        if (updateMeDto.role !== undefined)
            payload.role = updateMeDto.role;
        if (updateMeDto.marketSide !== undefined)
            payload.marketSide = updateMeDto.marketSide;
        if (updateMeDto.businessCategoryIds !== undefined)
            payload.businessCategoryIds = updateMeDto.businessCategoryIds;
        if (updateMeDto.description !== undefined) {
            const v = updateMeDto.description;
            payload.description =
                v === null || (typeof v === 'string' && !v.trim()) ? null : v.trim();
        }
        if (Object.keys(payload).length > 0) {
            await this.userRepository.update(userId, payload);
        }
        const nextUserType = updateMeDto.userType ?? user.userType;
        if (nextUserType !== enums_1.UserType.COMPANY) {
            await this.userRepository
                .createQueryBuilder()
                .update(user_entity_1.User)
                .set({
                companyName: () => 'NULL',
                companyNationalId: () => 'NULL',
                role: () => 'NULL',
            })
                .where('id = :userId', { userId })
                .execute();
        }
        const updatedUser = await this.findMe(userId);
        const nextVerificationLevel = this.isProfileCompleteForLevel2(updatedUser)
            ? enums_1.UserVerificationLevel.LEVEL_2_PROFILE_COMPLETED
            : enums_1.UserVerificationLevel.LEVEL_1_LOGGED_IN;
        if (updatedUser.verificationLevel !== nextVerificationLevel) {
            await this.userRepository.update(userId, {
                verificationLevel: nextVerificationLevel,
            });
            updatedUser.verificationLevel = nextVerificationLevel;
        }
        return updatedUser;
    }
    async update(id, updateUserDto) {
        await this.findOne(id);
        if (updateUserDto.phone) {
            const existing = await this.userRepository.findOne({
                where: { phone: updateUserDto.phone },
            });
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException('User with this phone already exists');
            }
        }
        await this.userRepository.update(id, updateUserDto);
        return this.findOne(id);
    }
    async remove(id) {
        await this.findOne(id);
        await this.userRepository.delete(id);
    }
    async getMyBillingContext(userId) {
        const now = new Date();
        const [subscriptionCatalog, featureCatalog, activeSubscriptions, rawUserFeatures] = await Promise.all([
            this.subscriptionPlanRepository.find({
                where: { isActive: true },
                order: { type: 'ASC', durationDays: 'ASC', createdAt: 'ASC' },
                take: 500,
            }),
            this.featurePlanRepository.find({
                where: { isActive: true },
                relations: ['feature'],
                order: { createdAt: 'ASC' },
                take: 500,
            }),
            this.userSubscriptionRepository.find({
                where: { userId, isActive: true, endAt: (0, typeorm_2.MoreThan)(now) },
                order: { endAt: 'ASC' },
                take: 200,
            }),
            this.userFeatureRepository.find({
                where: { userId },
                relations: ['feature'],
                order: { createdAt: 'DESC' },
                take: 300,
            }),
        ]);
        const activeFeatures = rawUserFeatures.filter((row) => {
            switch (row.feature.valueType) {
                case enums_1.FeatureValueType.BOOLEAN:
                    return row.valueBoolean === true;
                case enums_1.FeatureValueType.COUNT:
                    return (row.remainingCount ?? 0) > 0;
                case enums_1.FeatureValueType.DURATION: {
                    if (!row.endAt || row.endAt <= now)
                        return false;
                    if (row.startAt && row.startAt > now)
                        return false;
                    return true;
                }
                default:
                    return false;
            }
        });
        return {
            subscriptionCatalog: subscriptionCatalog.map((row) => ({
                code: row.code,
                name: row.name,
                type: row.type,
                durationDays: row.durationDays,
                priceAmount: row.priceAmount,
            })),
            featureCatalog: featureCatalog.map((row) => ({
                code: row.code,
                name: row.name,
                featureCode: row.feature.code,
                featureName: row.feature.name,
                valueType: row.valueType,
                activationMode: row.valueType === enums_1.FeatureValueType.BOOLEAN
                    ? 'BOOLEAN_FLAG'
                    : row.valueType === enums_1.FeatureValueType.COUNT
                        ? 'USAGE_COUNT'
                        : 'TIME_WINDOW',
                priceAmount: row.priceAmount,
                grantValueBoolean: row.grantValueBoolean,
                grantCount: row.grantCount,
                grantDurationDays: row.grantDurationDays,
            })),
            activeSubscriptions: activeSubscriptions.map((row) => ({
                type: row.type,
                startAt: row.startAt,
                endAt: row.endAt,
            })),
            activeFeatures: activeFeatures.map((row) => ({
                featureCode: row.feature.code,
                featureName: row.feature.name,
                valueType: row.feature.valueType,
                listingId: row.listingId,
                remainingCount: row.remainingCount,
                startAt: row.startAt,
                endAt: row.endAt,
            })),
        };
    }
    withAvatarPath(user) {
        return {
            ...user,
            avatarPath: user.avatarFile?.publicPath ?? undefined,
        };
    }
    looksLikeUuid(value) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());
    }
    resolveGeographyLabel(stored, resolveById) {
        if (!stored?.trim()) {
            return undefined;
        }
        const trimmed = stored.trim();
        const resolved = resolveById(trimmed);
        if (resolved) {
            return resolved;
        }
        if (!this.looksLikeUuid(trimmed)) {
            return trimmed;
        }
        return undefined;
    }
    isProfileCompleteForLevel2(user) {
        const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
        const hasBaseProfile = hasText(user.firstName) &&
            hasText(user.lastName) &&
            hasText(user.nationalCode) &&
            hasText(user.province) &&
            hasText(user.city) &&
            !!user.userType &&
            !!user.marketSide;
        if (!hasBaseProfile) {
            return false;
        }
        if (user.userType === enums_1.UserType.COMPANY) {
            if (!hasText(user.companyName) || !hasText(user.companyNationalId) || !hasText(user.role)) {
                return false;
            }
        }
        if (user.marketSide === enums_1.UserMarketSide.SELLER || user.marketSide === enums_1.UserMarketSide.BOTH) {
            if (!user.businessCategoryIds || user.businessCategoryIds.length === 0) {
                return false;
            }
        }
        return true;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.StoredFile)),
    __param(2, (0, typeorm_1.InjectRepository)(subscription_plan_entity_1.SubscriptionPlan)),
    __param(3, (0, typeorm_1.InjectRepository)(feature_plan_entity_1.FeaturePlan)),
    __param(4, (0, typeorm_1.InjectRepository)(user_subscription_entity_1.UserSubscription)),
    __param(5, (0, typeorm_1.InjectRepository)(user_feature_entity_1.UserFeature)),
    __param(6, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        category_service_1.CategoryService,
        location_service_1.LocationService])
], UsersService);
//# sourceMappingURL=users.service.js.map