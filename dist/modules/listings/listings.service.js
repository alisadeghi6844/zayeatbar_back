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
exports.ListingsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("./entities");
const entities_2 = require("../category/entities");
const category_service_1 = require("../category/category.service");
const user_entity_1 = require("../users/entities/user.entity");
const enums_1 = require("../../common/enums");
const entities_3 = require("../files/entities");
const location_service_1 = require("../location/location.service");
const listings_constants_1 = require("./listings.constants");
const query_sort_util_1 = require("../../common/utils/query-sort.util");
const iranian_phone_util_1 = require("../../common/utils/iranian-phone.util");
const LISTING_DEFAULT_SORT = [
    { expression: 'listing.createdAt', order: 'DESC' },
    { expression: 'listing.id', order: 'ASC' },
];
const LISTING_ID_TB = [{ expression: 'listing.id', order: 'ASC' }];
const LISTING_SORTABLE_COLUMNS = {
    createdAt: { expression: 'listing.createdAt', tiebreakers: LISTING_ID_TB },
    updatedAt: { expression: 'listing.updatedAt', tiebreakers: LISTING_ID_TB },
    publishedAt: { expression: 'listing.publishedAt', tiebreakers: LISTING_ID_TB },
    expiresAt: { expression: 'listing.expiresAt', tiebreakers: LISTING_ID_TB },
    reviewedAt: { expression: 'listing.reviewedAt', tiebreakers: LISTING_ID_TB },
    title: { expression: 'listing.title', tiebreakers: LISTING_ID_TB },
    priceAmount: {
        expression: 'listing.priceAmount',
        nulls: 'NULLS LAST',
        tiebreakers: [
            { expression: 'listing.createdAt', order: 'DESC' },
            { expression: 'listing.id', order: 'ASC' },
        ],
    },
    quantity: { expression: 'listing.quantity', tiebreakers: LISTING_ID_TB },
    viewsCount: { expression: 'listing.viewsCount', tiebreakers: LISTING_ID_TB },
    contactsCount: { expression: 'listing.contactsCount', tiebreakers: LISTING_ID_TB },
    sortScore: { expression: 'listing.sortScore', tiebreakers: LISTING_ID_TB },
    status: { expression: 'listing.status', tiebreakers: LISTING_ID_TB },
    type: { expression: 'listing.type', tiebreakers: LISTING_ID_TB },
    isFeatured: { expression: 'listing.isFeatured', tiebreakers: LISTING_ID_TB },
    isActive: { expression: 'listing.isActive', tiebreakers: LISTING_ID_TB },
    currency: { expression: 'listing.currency', tiebreakers: LISTING_ID_TB },
};
let ListingsService = class ListingsService {
    constructor(configService, listingRepository, listingMediaRepository, listingAttributeRepository, categoryRepository, categoryAttributeRepository, userRepository, storedFileRepository, categoryService, locationService) {
        this.configService = configService;
        this.listingRepository = listingRepository;
        this.listingMediaRepository = listingMediaRepository;
        this.listingAttributeRepository = listingAttributeRepository;
        this.categoryRepository = categoryRepository;
        this.categoryAttributeRepository = categoryAttributeRepository;
        this.userRepository = userRepository;
        this.storedFileRepository = storedFileRepository;
        this.categoryService = categoryService;
        this.locationService = locationService;
    }
    async expandCategoryFilterIds(categoryId) {
        const id = categoryId?.trim();
        if (!id)
            return [];
        return this.categoryService.expandParentIdsToDescendants([id]);
    }
    async create(ownerId, dto) {
        return this.createWithOwnerOrContact(dto, { ownerId });
    }
    async createWithOwnerOrContact(dto, contact) {
        await this.ensureCategoryExists(dto.categoryId);
        this.validateLocation(dto.province, dto.city);
        this.validatePrice(dto.priceType, dto.priceAmount, dto.priceUnit);
        this.assertPriceUnitMatchesQuantityUnit(dto.unit, dto.priceType, dto.priceUnit);
        const entity = this.listingRepository.create({
            title: dto.title,
            type: dto.type,
            categoryId: dto.categoryId,
            quantity: String(dto.quantity),
            unit: dto.unit,
            description: dto.description,
            province: String(dto.province),
            city: String(dto.city),
            priceType: dto.priceType,
            priceAmount: dto.priceAmount ?? null,
            priceUnit: dto.priceUnit ?? null,
            ownerId: contact.ownerId ?? null,
            contactPhone: contact.contactPhone ?? null,
            companyName: contact.companyName ?? null,
            currency: dto.currency?.trim() || 'IRR',
            isActive: dto.isActive ?? true,
            status: enums_1.ListingStatus.PENDING,
            rejectReason: null,
            reviewedAt: null,
            reviewedByAdminId: null,
            publishedAt: null,
            expiresAt: null,
        });
        const saved = await this.listingRepository.save(entity);
        if (dto.attributes?.length) {
            await this.replaceListingAttributes(saved.id, saved.categoryId, dto.attributes);
        }
        return this.findOneById(saved.id);
    }
    async createListingForUser(ownerUserId, dto) {
        const user = await this.userRepository.findOne({ where: { id: ownerUserId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.create(ownerUserId, dto);
    }
    async createListingForUserByReference(dto, lookup) {
        const userId = lookup.userId?.trim();
        const phone = lookup.phone?.trim();
        const companyName = lookup.companyName?.trim();
        if (!userId && !phone) {
            throw new common_1.BadRequestException('One of userId or phone is required');
        }
        if (userId) {
            return this.createListingForUser(userId, dto);
        }
        const normalizedPhone = (0, iranian_phone_util_1.normalizeIranianMobile)(phone);
        if (!normalizedPhone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        const user = await this.userRepository.findOne({
            where: { phone: normalizedPhone },
            select: ['id'],
        });
        if (user) {
            return this.create(user.id, dto);
        }
        await this.assertAdminExists(lookup.adminId);
        if (!companyName?.trim()) {
            throw new common_1.BadRequestException('companyName is required when user is not selected');
        }
        return this.createWithOwnerOrContact(dto, {
            ownerId: null,
            contactPhone: normalizedPhone,
            companyName: companyName.trim(),
        });
    }
    async findMine(ownerId, query) {
        await this.deactivateAllExpiredListings();
        const qb = this.listingRepository
            .createQueryBuilder('listing')
            .leftJoinAndSelect('listing.category', 'category')
            .leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .leftJoinAndSelect('listing.attributes', 'attributes')
            .leftJoinAndSelect('attributes.attribute', 'attribute')
            .leftJoinAndSelect('attributes.option', 'attributeOption')
            .where('listing.ownerId = :ownerId', { ownerId });
        if (query?.type)
            qb.andWhere('listing.type = :type', { type: query.type });
        if (query?.status)
            qb.andWhere('listing.status = :status', { status: query.status });
        if (query?.priceType)
            qb.andWhere('listing.priceType = :priceType', { priceType: query.priceType });
        if (query?.categoryId) {
            const categoryIds = await this.expandCategoryFilterIds(query.categoryId);
            if (categoryIds.length) {
                qb.andWhere('listing.categoryId IN (:...categoryIds)', { categoryIds });
            }
        }
        if (query?.title) {
            qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${query.title}%` });
        }
        if (query?.showOnHomePage !== undefined) {
            qb.andWhere('listing.showOnHomePage = :showOnHomePage', {
                showOnHomePage: query.showOnHomePage,
            });
        }
        const now = new Date();
        if (query?.expired === true) {
            qb.andWhere('listing.expiresAt IS NOT NULL').andWhere('listing.expiresAt <= :now', { now });
        }
        else if (query?.expired === false) {
            qb.andWhere('listing.status = :approved', { approved: enums_1.ListingStatus.APPROVED })
                .andWhere('listing.isActive = :active', { active: true })
                .andWhere('listing.expiresAt IS NOT NULL')
                .andWhere('listing.expiresAt > :now', { now });
        }
        this.applyListingSort(qb, query ?? {});
        const listings = await qb.getMany();
        return listings.map((listing) => this.enrichListing(this.withLocationNames(this.sortListingMedia(listing))));
    }
    async findAll(query, options) {
        await this.deactivateAllExpiredListings();
        const publicQuery = {
            ...query,
            showOnHomePage: query.showOnHomePage === true ? true : undefined,
        };
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.listingRepository
            .createQueryBuilder('listing')
            .leftJoinAndSelect('listing.category', 'category')
            .leftJoinAndSelect('category.parent', 'parentCategory');
        if (options?.includeOwner) {
            qb.leftJoinAndSelect('listing.owner', 'owner');
        }
        qb.leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .where('listing.status = :status', { status: enums_1.ListingStatus.APPROVED })
            .andWhere('listing.isActive = :isActive', { isActive: true })
            .andWhere('listing.expiresAt IS NOT NULL')
            .andWhere('listing.expiresAt > :now', { now: new Date() });
        if (publicQuery.type)
            qb.andWhere('listing.type = :type', { type: publicQuery.type });
        if (publicQuery.priceType) {
            qb.andWhere('listing.priceType = :priceType', { priceType: publicQuery.priceType });
        }
        if (publicQuery.categoryId) {
            const categoryIds = await this.expandCategoryFilterIds(publicQuery.categoryId);
            if (categoryIds.length) {
                qb.andWhere('listing.categoryId IN (:...categoryIds)', { categoryIds });
            }
        }
        if (publicQuery.ownerId?.trim()) {
            qb.andWhere('listing.ownerId = :listingOwnerFilterId', {
                listingOwnerFilterId: publicQuery.ownerId.trim(),
            });
        }
        if (publicQuery.city !== undefined) {
            qb.andWhere('listing.city = :city', { city: String(publicQuery.city) });
        }
        if (publicQuery.province !== undefined) {
            qb.andWhere('listing.province = :province', {
                province: String(publicQuery.province),
            });
        }
        if (publicQuery.title) {
            qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${publicQuery.title}%` });
        }
        if (publicQuery.unit)
            qb.andWhere('listing.unit = :unit', { unit: publicQuery.unit });
        if (publicQuery.priceUnit) {
            qb.andWhere('listing.priceUnit = :priceUnit', { priceUnit: publicQuery.priceUnit });
        }
        if (publicQuery.currency !== undefined) {
            const c = String(publicQuery.currency).trim();
            if (c)
                qb.andWhere('listing.currency = :currency', { currency: c });
        }
        if (publicQuery.isFeatured !== undefined) {
            qb.andWhere('listing.isFeatured = :isFeatured', { isFeatured: publicQuery.isFeatured });
        }
        if (publicQuery.showOnHomePage !== undefined) {
            qb.andWhere('listing.showOnHomePage = :showOnHomePage', {
                showOnHomePage: publicQuery.showOnHomePage,
            });
        }
        if (publicQuery.minPrice !== undefined) {
            qb.andWhere('listing.priceAmount IS NOT NULL').andWhere('listing.priceAmount >= :minPrice', {
                minPrice: publicQuery.minPrice,
            });
        }
        if (publicQuery.maxPrice !== undefined) {
            qb.andWhere('listing.priceAmount IS NOT NULL').andWhere('listing.priceAmount <= :maxPrice', {
                maxPrice: publicQuery.maxPrice,
            });
        }
        const hasSearchQuery = publicQuery.search?.trim();
        const minMatchPercent = Math.max(30, publicQuery.minMatchPercent ?? 30);
        const keywords = hasSearchQuery ? this.extractKeywords(hasSearchQuery) : [];
        if (hasSearchQuery && keywords.length > 0) {
            const titleWeight = 50;
            const categoryWeight = 40;
            const parentCategoryWeight = 20;
            const descriptionWeight = 20;
            const keywordConditions = [];
            keywords.forEach((keyword, idx) => {
                keywordConditions.push(`(
          CASE WHEN listing.title ILIKE :kw${idx} THEN ${titleWeight} ELSE 0 END
          + CASE WHEN category.name ILIKE :kw${idx} THEN ${categoryWeight} ELSE 0 END
          + CASE WHEN parentCategory.name ILIKE :kw${idx} THEN ${parentCategoryWeight} ELSE 0 END
          + CASE WHEN listing.description ILIKE :kw${idx} THEN ${descriptionWeight} ELSE 0 END
        )`);
                qb.setParameter(`kw${idx}`, `%${keyword}%`);
            });
            const maxPossibleScore = keywords.length * (titleWeight + categoryWeight + parentCategoryWeight + descriptionWeight);
            const minRequiredScore = Math.ceil((minMatchPercent / 100) * maxPossibleScore);
            qb.addSelect(`(${keywordConditions.join(' + ')})`, 'match_score');
            qb.addSelect(`LEAST(100, (${keywordConditions.join(' + ')}) * 100.0 / NULLIF(${maxPossibleScore}, 0))`, 'match_percent');
            qb.andWhere(`(${keywordConditions.join(' + ')}) >= :minScore`, { minScore: minRequiredScore });
            qb.orderBy('match_score', 'DESC')
                .addOrderBy('listing.isFeatured', 'DESC')
                .addOrderBy('listing.createdAt', 'DESC')
                .addOrderBy('listing.id', 'ASC');
        }
        else {
            this.applyListingSort(qb, publicQuery);
        }
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        const viewerAuthenticated = !!options?.includeOwner;
        return {
            data: data.map((listing) => {
                const row = this.enrichListing(this.withLocationNames(this.sortListingMedia(listing)));
                this.applyPublicListingViewerPrivacy(row, viewerAuthenticated);
                if (hasSearchQuery && keywords?.length) {
                    row.matchScore = listing.match_score ?? 0;
                    row.matchPercent = Math.round(listing.match_percent ?? 0);
                }
                return row;
            }),
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    async findAllForAdmin(query) {
        await this.deactivateAllExpiredListings();
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.listingRepository
            .createQueryBuilder('listing')
            .leftJoinAndSelect('listing.owner', 'owner')
            .leftJoinAndSelect('listing.category', 'category')
            .leftJoinAndSelect('category.parent', 'parentCategory')
            .leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .leftJoinAndSelect('listing.attributes', 'attributes')
            .leftJoinAndSelect('attributes.attribute', 'attribute')
            .leftJoinAndSelect('attributes.option', 'attributeOption');
        if (query.type)
            qb.andWhere('listing.type = :type', { type: query.type });
        if (query.status)
            qb.andWhere('listing.status = :status', { status: query.status });
        if (query.priceType)
            qb.andWhere('listing.priceType = :priceType', { priceType: query.priceType });
        if (query.categoryId) {
            const categoryIds = await this.expandCategoryFilterIds(query.categoryId);
            if (categoryIds.length) {
                qb.andWhere('listing.categoryId IN (:...categoryIds)', { categoryIds });
            }
        }
        if (query.ownerId?.trim()) {
            qb.andWhere('listing.ownerId = :listingOwnerFilterId', {
                listingOwnerFilterId: query.ownerId.trim(),
            });
        }
        if (query.city !== undefined)
            qb.andWhere('listing.city = :city', { city: String(query.city) });
        if (query.province !== undefined) {
            qb.andWhere('listing.province = :province', {
                province: String(query.province),
            });
        }
        if (query.title) {
            qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${query.title}%` });
        }
        if (query.unit)
            qb.andWhere('listing.unit = :unit', { unit: query.unit });
        if (query.priceUnit) {
            qb.andWhere('listing.priceUnit = :priceUnit', { priceUnit: query.priceUnit });
        }
        if (query.currency !== undefined) {
            const c = String(query.currency).trim();
            if (c)
                qb.andWhere('listing.currency = :currency', { currency: c });
        }
        if (query.isFeatured !== undefined) {
            qb.andWhere('listing.isFeatured = :isFeatured', { isFeatured: query.isFeatured });
        }
        if (query.showOnHomePage !== undefined) {
            qb.andWhere('listing.showOnHomePage = :showOnHomePage', {
                showOnHomePage: query.showOnHomePage,
            });
        }
        if (query.minPrice !== undefined) {
            qb.andWhere('listing.priceAmount IS NOT NULL').andWhere('listing.priceAmount >= :minPrice', {
                minPrice: query.minPrice,
            });
        }
        if (query.maxPrice !== undefined) {
            qb.andWhere('listing.priceAmount IS NOT NULL').andWhere('listing.priceAmount <= :maxPrice', {
                maxPrice: query.maxPrice,
            });
        }
        if (query.createdFrom) {
            const from = new Date(query.createdFrom);
            from.setHours(0, 0, 0, 0);
            qb.andWhere('listing.createdAt >= :createdFrom', { createdFrom: from });
        }
        if (query.createdTo) {
            const to = new Date(query.createdTo);
            to.setHours(23, 59, 59, 999);
            qb.andWhere('listing.createdAt <= :createdTo', { createdTo: to });
        }
        this.applyListingSort(qb, query);
        qb.skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        return {
            data: data.map((listing) => this.enrichListing(this.withLocationNames(this.sortListingMedia(listing)))),
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    async findOnePublic(id, options) {
        const listing = await this.loadListingById(id);
        const now = new Date();
        if (listing.status !== enums_1.ListingStatus.APPROVED ||
            !listing.isActive ||
            !listing.expiresAt ||
            listing.expiresAt <= now) {
            throw new common_1.NotFoundException('Listing not found');
        }
        const out = this.enrichListing(this.withLocationNames(this.sortListingMedia(listing)));
        this.applyPublicListingViewerPrivacy(out, !!options?.includeOwner);
        return out;
    }
    async findRelatedPublic(id, query, options) {
        await this.deactivateAllExpiredListings();
        const current = await this.findOnePublic(id, { includeOwner: false });
        const page = query.page ?? 1;
        const limit = query.limit ?? 8;
        const now = new Date();
        const relatedCategoryIds = await this.categoryService.getSelfAncestorsAndDescendantsIds(current.categoryId);
        const qb = this.listingRepository
            .createQueryBuilder('listing')
            .leftJoinAndSelect('listing.category', 'category')
            .leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .where('listing.id != :id', { id: current.id })
            .andWhere('listing.status = :status', { status: enums_1.ListingStatus.APPROVED })
            .andWhere('listing.isActive = :active', { active: true })
            .andWhere('listing.expiresAt IS NOT NULL')
            .andWhere('listing.expiresAt > :now', { now });
        qb.andWhere(new typeorm_2.Brackets((similarQb) => {
            similarQb
                .where('listing.categoryId IN (:...relatedCategoryIds)', {
                relatedCategoryIds,
            })
                .orWhere('listing.type = :type', { type: current.type })
                .orWhere('listing.priceType = :priceType', { priceType: current.priceType });
            if (current.city) {
                similarQb.orWhere('listing.city = :city', { city: current.city });
            }
            if (current.province) {
                similarQb.orWhere('listing.province = :province', {
                    province: current.province,
                });
            }
        }));
        const hasPriceWindow = current.priceType === enums_1.ListingPriceType.FIXED &&
            current.priceAmount !== null &&
            current.priceAmount !== undefined;
        let minPriceWindow = 0;
        let maxPriceWindow = 0;
        if (hasPriceWindow) {
            const currentAmount = Number(current.priceAmount);
            minPriceWindow = Math.max(0, Math.floor(currentAmount * 0.7));
            maxPriceWindow = Math.ceil(currentAmount * 1.3);
        }
        const cityScoreSql = current.city
            ? `CASE WHEN listing."city" = :scoreCity THEN 20 ELSE 0 END`
            : '0';
        const provinceScoreSql = current.province
            ? `CASE WHEN listing."province" = :scoreProvince THEN 10 ELSE 0 END`
            : '0';
        qb.addSelect(`(
        CASE
          WHEN listing."categoryId" = :scoreCategoryId THEN 60
          WHEN listing."categoryId" IN (:...relatedCategoryIds) THEN 48
          ELSE 0
        END
        + CASE WHEN listing."type" = :scoreType THEN 25 ELSE 0 END
        + (${cityScoreSql})
        + (${provinceScoreSql})
        + CASE WHEN listing."priceType" = :scorePriceType THEN 8 ELSE 0 END
        + CASE WHEN listing."isFeatured" = true THEN 4 ELSE 0 END
        + CASE
            WHEN :usePriceWindow = true
              AND listing."priceType" = :fixedPriceType
              AND listing."priceAmount" IS NOT NULL
              AND listing."priceAmount" BETWEEN :minPriceWindow AND :maxPriceWindow
            THEN 15
            ELSE 0
          END
      )`, 'related_score')
            .setParameter('scoreCategoryId', current.categoryId)
            .setParameter('relatedCategoryIds', relatedCategoryIds)
            .setParameter('scoreType', current.type)
            .setParameter('scorePriceType', current.priceType)
            .setParameter('usePriceWindow', hasPriceWindow)
            .setParameter('fixedPriceType', enums_1.ListingPriceType.FIXED)
            .setParameter('minPriceWindow', minPriceWindow)
            .setParameter('maxPriceWindow', maxPriceWindow);
        if (current.city) {
            qb.setParameter('scoreCity', current.city);
        }
        if (current.province) {
            qb.setParameter('scoreProvince', current.province);
        }
        qb.orderBy('related_score', 'DESC')
            .addOrderBy('listing.createdAt', 'DESC')
            .addOrderBy('listing.id', 'ASC')
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        const viewerAuthenticated = !!options?.viewerAuthenticated;
        return {
            data: data.map((listing) => {
                const row = this.enrichListing(this.withLocationNames(this.sortListingMedia(listing)));
                this.applyPublicListingViewerPrivacy(row, viewerAuthenticated);
                return row;
            }),
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    async findOneMine(ownerId, id) {
        const listing = await this.loadListingById(id);
        if (listing.ownerId !== ownerId) {
            throw new common_1.ForbiddenException('You can only view your own listing');
        }
        return this.enrichListing(this.withLocationNames(listing));
    }
    async findOneForAdmin(id) {
        return this.enrichListing(this.withLocationNames(await this.loadListingById(id)));
    }
    async updateMyListing(ownerId, listingId, dto) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing) {
            throw new common_1.NotFoundException('Listing not found');
        }
        if (listing.ownerId !== ownerId) {
            throw new common_1.ForbiddenException('You can only edit your own listing');
        }
        if (dto.categoryId) {
            await this.ensureCategoryExists(dto.categoryId);
        }
        const nextProvince = dto.province ?? listing.province;
        const nextCity = dto.city ?? listing.city;
        this.validateLocation(nextProvince, nextCity);
        const nextPriceType = dto.priceType ?? listing.priceType;
        const nextPriceAmount = dto.priceAmount !== undefined ? dto.priceAmount : listing.priceAmount;
        const nextPriceUnit = dto.priceUnit !== undefined ? dto.priceUnit : listing.priceUnit;
        const nextUnit = dto.unit ?? listing.unit;
        this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);
        this.assertPriceUnitMatchesQuantityUnit(nextUnit, nextPriceType, nextPriceUnit);
        const { attributes: _attr, images: _img, ...listingPatch } = dto;
        Object.assign(listing, {
            ...listingPatch,
            quantity: dto.quantity !== undefined ? String(dto.quantity) : listing.quantity,
            province: dto.province !== undefined ? String(dto.province) : listing.province,
            city: dto.city !== undefined ? String(dto.city) : listing.city,
            status: enums_1.ListingStatus.PENDING,
            rejectReason: null,
            reviewedAt: null,
            reviewedByAdminId: null,
        });
        const saved = await this.listingRepository.save(listing);
        if (dto.attributes !== undefined) {
            await this.replaceListingAttributes(saved.id, saved.categoryId, dto.attributes ?? []);
        }
        return this.findOneById(saved.id);
    }
    async updateByAdmin(listingId, dto) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing) {
            throw new common_1.NotFoundException('Listing not found');
        }
        if (dto.categoryId) {
            await this.ensureCategoryExists(dto.categoryId);
        }
        const nextProvince = dto.province ?? listing.province;
        const nextCity = dto.city ?? listing.city;
        this.validateLocation(nextProvince, nextCity);
        const nextPriceType = dto.priceType ?? listing.priceType;
        const nextPriceAmount = dto.priceAmount !== undefined ? dto.priceAmount : listing.priceAmount;
        const nextPriceUnit = dto.priceUnit !== undefined ? dto.priceUnit : listing.priceUnit;
        const nextUnit = dto.unit ?? listing.unit;
        this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);
        this.assertPriceUnitMatchesQuantityUnit(nextUnit, nextPriceType, nextPriceUnit);
        const { attributes: _attr, images: _img, ...listingPatch } = dto;
        Object.assign(listing, {
            ...listingPatch,
            quantity: dto.quantity !== undefined ? String(dto.quantity) : listing.quantity,
            province: dto.province !== undefined ? String(dto.province) : listing.province,
            city: dto.city !== undefined ? String(dto.city) : listing.city,
        });
        const saved = await this.listingRepository.save(listing);
        if (dto.attributes !== undefined) {
            await this.replaceListingAttributes(saved.id, saved.categoryId, dto.attributes ?? []);
        }
        return this.findOneById(saved.id);
    }
    async deleteMyListing(ownerId, listingId) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing) {
            throw new common_1.NotFoundException('Listing not found');
        }
        if (listing.ownerId !== ownerId) {
            throw new common_1.ForbiddenException('You can only delete your own listing');
        }
        await this.listingRepository.delete(listingId);
    }
    async deleteByAdmin(listingId, adminId) {
        await this.assertAdminExists(adminId);
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing) {
            throw new common_1.NotFoundException('Listing not found');
        }
        await this.listingRepository.delete(listingId);
    }
    async approveByAdmin(listingId, adminId) {
        await this.assertAdminExists(adminId);
        const listing = await this.loadListingById(listingId);
        const approvedAt = new Date();
        listing.status = enums_1.ListingStatus.APPROVED;
        listing.rejectReason = null;
        listing.reviewedAt = approvedAt;
        listing.reviewedByAdminId = adminId;
        if (!listing.expiresAt) {
            listing.publishedAt = approvedAt;
            listing.expiresAt = new Date(approvedAt.getTime() + this.getListingApprovedTtlMs());
        }
        await this.listingRepository.save(listing);
        return this.findOneById(listing.id);
    }
    async refreshExpirationByAdmin(listingId, adminId, days) {
        await this.assertAdminExists(adminId);
        const listing = await this.loadListingById(listingId);
        if (listing.status !== enums_1.ListingStatus.APPROVED) {
            throw new common_1.BadRequestException('فقط آگهی‌های تأیید شده قابل تمدید هستند');
        }
        let ttlMs;
        if (days !== undefined && days > 0) {
            ttlMs = days * 24 * 60 * 60 * 1000;
        }
        else {
            ttlMs = this.getListingApprovedTtlMs();
        }
        const now = new Date();
        listing.expiresAt = new Date(now.getTime() + ttlMs);
        listing.isActive = true;
        await this.listingRepository.save(listing);
        return this.findOneById(listing.id);
    }
    async rejectByAdmin(listingId, adminId, dto) {
        await this.assertAdminExists(adminId);
        const listing = await this.loadListingById(listingId);
        listing.status = enums_1.ListingStatus.REJECTED;
        listing.rejectReason = dto.reason.trim();
        listing.reviewedAt = new Date();
        listing.reviewedByAdminId = adminId;
        listing.publishedAt = null;
        listing.expiresAt = null;
        await this.listingRepository.save(listing);
        return this.findOneById(listing.id);
    }
    async setHomepageVisibilityByAdmin(listingId, adminId, showOnHomePage) {
        await this.assertAdminExists(adminId);
        const listing = await this.loadListingById(listingId);
        listing.showOnHomePage = showOnHomePage;
        await this.listingRepository.save(listing);
        return this.findOneById(listing.id);
    }
    async deactivateListingIfExpired(listing) {
        const now = new Date();
        if (!listing.expiresAt || listing.expiresAt > now || !listing.isActive) {
            return;
        }
        await this.listingRepository.update({ id: listing.id }, { isActive: false });
        listing.isActive = false;
    }
    async deactivateAllExpiredListings() {
        const now = new Date();
        await this.listingRepository
            .createQueryBuilder()
            .update(entities_1.Listing)
            .set({ isActive: false })
            .where('expiresAt IS NOT NULL')
            .andWhere('expiresAt <= :now', { now })
            .andWhere('isActive = :active', { active: true })
            .execute();
    }
    async loadListingById(id) {
        const listing = await this.listingRepository.findOne({
            where: { id },
            relations: [
                'category',
                'category.parent',
                'owner',
                'media',
                'media.file',
                'attributes',
                'attributes.attribute',
                'attributes.option',
            ],
        });
        if (!listing) {
            throw new common_1.NotFoundException('Listing not found');
        }
        await this.deactivateListingIfExpired(listing);
        return this.sortListingMedia(listing);
    }
    async findOneById(id) {
        const listing = await this.loadListingById(id);
        return this.enrichListing(listing);
    }
    validateRawListingImageFiles(files) {
        this.assertListingImageAggregateLimits(0, 0, files);
    }
    assertListingImageAggregateLimits(priorImageCount, priorImageBytes, incoming) {
        const incomingCount = incoming.length;
        if (priorImageCount + incomingCount > listings_constants_1.LISTING_IMAGE_MAX_COUNT) {
            throw new common_1.BadRequestException(`At most ${listings_constants_1.LISTING_IMAGE_MAX_COUNT} images are allowed per listing`);
        }
        const incomingBytes = incoming.reduce((sum, f) => sum + Number(f.size ?? 0), 0);
        if (priorImageBytes + incomingBytes > listings_constants_1.LISTING_IMAGE_MAX_TOTAL_BYTES) {
            throw new common_1.BadRequestException(`Total size of all listing images must be ${listings_constants_1.LISTING_IMAGE_MAX_TOTAL_BYTES / (1024 * 1024)}MB or less`);
        }
    }
    applyPublicListingViewerPrivacy(listing, viewerAuthenticated) {
        if (!viewerAuthenticated) {
            Reflect.deleteProperty(listing, 'owner');
            Reflect.deleteProperty(listing, 'contactPhone');
        }
    }
    enrichListing(listing) {
        const now = Date.now();
        const isExpired = listing.status === enums_1.ListingStatus.APPROVED &&
            (!listing.expiresAt || now >= listing.expiresAt.getTime());
        listing.isExpired = isExpired;
        if (!listing.owner && listing.contactPhone) {
            listing.owner = {
                id: null,
                phone: listing.contactPhone,
                companyName: listing.companyName ?? null,
                firstName: null,
                lastName: null,
                userType: enums_1.UserType.INDIVIDUAL,
            };
        }
        return listing;
    }
    async addImages(ownerId, listingId, fileIds, primaryFileId) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.ownerId !== ownerId)
            throw new common_1.ForbiddenException('You can only edit your own listing');
        if (!fileIds.length) {
            throw new common_1.BadRequestException('No image fileIds provided');
        }
        const existingImages = await this.listingMediaRepository.find({
            where: { listingId, mediaType: enums_1.ListingMediaType.IMAGE },
            relations: ['file'],
        });
        const priorImageCount = existingImages.length;
        const priorImageBytes = existingImages.reduce((sum, m) => sum + Number(m.file?.size ?? 0), 0);
        const files = await this.storedFileRepository.findByIds(fileIds);
        if (files.length !== fileIds.length) {
            throw new common_1.BadRequestException('Some files were not found');
        }
        this.assertListingImageAggregateLimits(priorImageCount, priorImageBytes, files);
        const nextOrderBase = await this.listingMediaRepository.count({
            where: { listingId },
        });
        const rows = files.map((f, idx) => this.listingMediaRepository.create({
            listingId,
            fileId: f.id,
            mediaType: enums_1.ListingMediaType.IMAGE,
            isPrimary: false,
            order: nextOrderBase + idx,
        }));
        await this.listingMediaRepository.save(rows);
        const primary = primaryFileId ?? fileIds[0];
        await this.setPrimaryMedia(ownerId, listingId, primary);
        return this.findOneById(listingId);
    }
    async addImagesByAdmin(listingId, fileIds, primaryFileId) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (!fileIds.length) {
            throw new common_1.BadRequestException('No image fileIds provided');
        }
        const existingImages = await this.listingMediaRepository.find({
            where: { listingId, mediaType: enums_1.ListingMediaType.IMAGE },
            relations: ['file'],
        });
        const priorImageCount = existingImages.length;
        const priorImageBytes = existingImages.reduce((sum, m) => sum + Number(m.file?.size ?? 0), 0);
        const files = await this.storedFileRepository.findByIds(fileIds);
        if (files.length !== fileIds.length) {
            throw new common_1.BadRequestException('Some files were not found');
        }
        this.assertListingImageAggregateLimits(priorImageCount, priorImageBytes, files);
        const nextOrderBase = await this.listingMediaRepository.count({
            where: { listingId },
        });
        const rows = files.map((f, idx) => this.listingMediaRepository.create({
            listingId,
            fileId: f.id,
            mediaType: enums_1.ListingMediaType.IMAGE,
            isPrimary: false,
            order: nextOrderBase + idx,
        }));
        await this.listingMediaRepository.save(rows);
        const primary = primaryFileId ?? fileIds[0];
        await this.listingMediaRepository.update({ listingId }, { isPrimary: false });
        await this.listingMediaRepository.update({ listingId, fileId: primary }, { isPrimary: true });
        return this.findOneById(listingId);
    }
    async replaceListingImages(ownerId, listingId, fileIds) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.ownerId !== ownerId)
            throw new common_1.ForbiddenException('You can only edit your own listing');
        if (!fileIds.length) {
            await this.listingMediaRepository.delete({
                listingId,
                mediaType: enums_1.ListingMediaType.IMAGE,
            });
            return this.findOneById(listingId);
        }
        const files = await this.storedFileRepository.findByIds(fileIds);
        if (files.length !== fileIds.length) {
            throw new common_1.BadRequestException('Some files were not found');
        }
        this.assertListingImageAggregateLimits(0, 0, files);
        await this.listingMediaRepository.delete({
            listingId,
            mediaType: enums_1.ListingMediaType.IMAGE,
        });
        const rows = files.map((f, idx) => this.listingMediaRepository.create({
            listingId,
            fileId: f.id,
            mediaType: enums_1.ListingMediaType.IMAGE,
            isPrimary: false,
            order: idx,
        }));
        await this.listingMediaRepository.save(rows);
        await this.setPrimaryMedia(ownerId, listingId, fileIds[0]);
        return this.findOneById(listingId);
    }
    async setPrimaryMedia(ownerId, listingId, fileId) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.ownerId !== ownerId)
            throw new common_1.ForbiddenException('You can only edit your own listing');
        const target = await this.listingMediaRepository.findOne({
            where: { listingId, fileId },
        });
        if (!target)
            throw new common_1.NotFoundException('Media not found');
        await this.listingMediaRepository.update({ listingId }, { isPrimary: false });
        await this.listingMediaRepository.update({ id: target.id }, { isPrimary: true });
        return this.findOneById(listingId);
    }
    async setVideo(ownerId, listingId, videoFileId) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.ownerId !== ownerId)
            throw new common_1.ForbiddenException('You can only edit your own listing');
        const file = await this.storedFileRepository.findOne({ where: { id: videoFileId } });
        if (!file)
            throw new common_1.BadRequestException('Video file not found');
        if (Number(file.size) > 6 * 1024 * 1024) {
            throw new common_1.BadRequestException('Video size must be <= 6MB');
        }
        await this.listingMediaRepository.delete({ listingId, mediaType: enums_1.ListingMediaType.VIDEO });
        const row = this.listingMediaRepository.create({
            listingId,
            fileId: file.id,
            mediaType: enums_1.ListingMediaType.VIDEO,
            isPrimary: false,
            order: 0,
        });
        await this.listingMediaRepository.save(row);
        return this.findOneById(listingId);
    }
    async replaceListingAttributes(listingId, categoryId, attributes) {
        await this.listingAttributeRepository.delete({ listingId });
        if (!attributes.length)
            return;
        const validAttributeIds = new Set((await this.categoryAttributeRepository.find({
            where: { categoryId },
            select: ['id'],
        })).map((a) => a.id));
        const rows = attributes.map((a) => {
            if (!validAttributeIds.has(a.attributeId)) {
                throw new common_1.BadRequestException('One or more attributes do not belong to the selected category');
            }
            return this.listingAttributeRepository.create({
                listingId,
                attributeId: a.attributeId,
                optionId: a.optionId ?? null,
                valueText: a.valueText ?? null,
                valueNumber: a.valueNumber !== undefined && a.valueNumber !== null ? String(a.valueNumber) : null,
                valueBoolean: a.valueBoolean ?? null,
                valueJson: a.valueJson ?? null,
            });
        });
        await this.listingAttributeRepository.save(rows);
    }
    async ensureCategoryExists(categoryId) {
        const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
        if (!category) {
            throw new common_1.BadRequestException('Category not found');
        }
    }
    async assertAdminExists(adminId) {
        const admin = await this.userRepository.findOne({
            where: { id: adminId },
            select: ['id', 'systemRole'],
        });
        if (!admin) {
            throw new common_1.NotFoundException('Admin user not found');
        }
        if (admin.systemRole !== enums_1.SystemRole.ADMIN && admin.systemRole !== enums_1.SystemRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('Admin access required');
        }
    }
    validatePrice(priceType, priceAmount, priceUnit) {
        if (priceType === enums_1.ListingPriceType.FIXED) {
            if (priceAmount === null || priceAmount === undefined) {
                throw new common_1.BadRequestException('priceAmount is required when priceType is FIXED');
            }
            if (priceUnit === null || priceUnit === undefined) {
                throw new common_1.BadRequestException('priceUnit is required when priceType is FIXED');
            }
            if (Number(priceAmount) < 0) {
                throw new common_1.BadRequestException('priceAmount cannot be negative');
            }
            return;
        }
        if (priceAmount !== null && priceAmount !== undefined && Number(priceAmount) < 0) {
            throw new common_1.BadRequestException('priceAmount cannot be negative');
        }
    }
    assertPriceUnitMatchesQuantityUnit(quantityUnit, priceType, priceUnit) {
        if (priceType !== enums_1.ListingPriceType.FIXED) {
            return;
        }
        if (priceUnit === null || priceUnit === undefined) {
            return;
        }
        const perNumber = new Set([
            enums_1.ListingPriceUnit.TOMAN_PER_NUMBER,
            enums_1.ListingPriceUnit.DOLLAR_PER_NUMBER,
            enums_1.ListingPriceUnit.EURO_PER_NUMBER,
        ]);
        const perTon = new Set([
            enums_1.ListingPriceUnit.TOMAN_PER_TON,
            enums_1.ListingPriceUnit.DOLLAR_PER_TON,
            enums_1.ListingPriceUnit.EURO_PER_TON,
        ]);
        const perKg = new Set([enums_1.ListingPriceUnit.TOMAN_PER_KILOGRAM]);
        if (quantityUnit === enums_1.ListingQuantityUnit.NUMBER) {
            if (!perNumber.has(priceUnit)) {
                throw new common_1.BadRequestException('When unit is NUMBER, priceUnit must be TOMAN_PER_NUMBER, DOLLAR_PER_NUMBER, or EURO_PER_NUMBER');
            }
            return;
        }
        if (quantityUnit === enums_1.ListingQuantityUnit.TON) {
            if (!perTon.has(priceUnit)) {
                throw new common_1.BadRequestException('When unit is TON, priceUnit must be TOMAN_PER_TON, DOLLAR_PER_TON, or EURO_PER_TON');
            }
            return;
        }
        if (quantityUnit === enums_1.ListingQuantityUnit.KILOGRAM) {
            if (!perKg.has(priceUnit)) {
                throw new common_1.BadRequestException('When unit is KILOGRAM, priceUnit must be TOMAN_PER_KILOGRAM');
            }
        }
    }
    validateLocation(provinceId, cityId) {
        const p = provinceId?.trim() ?? '';
        const c = cityId?.trim() ?? '';
        if (!p && !c) {
            return;
        }
        if (!p || !c) {
            throw new common_1.BadRequestException('province and city must both be set together');
        }
        if (!this.locationService.hasProvinceId(p)) {
            throw new common_1.BadRequestException('province is invalid');
        }
        if (!this.locationService.hasCityId(c)) {
            throw new common_1.BadRequestException('city is invalid');
        }
        if (!this.locationService.isCityInProvince(c, p)) {
            throw new common_1.BadRequestException('city does not belong to the selected province');
        }
    }
    applyListingSort(qb, query) {
        if (query.sortBy?.trim()) {
            (0, query_sort_util_1.applyAllowedQuerySort)(qb, {
                sortBy: query.sortBy,
                sortOrder: query.sortOrder,
                allowedColumns: LISTING_SORTABLE_COLUMNS,
                defaultSort: LISTING_DEFAULT_SORT,
            });
            return;
        }
        const s = query.sort ?? enums_1.ListingSort.NEWEST;
        switch (s) {
            case enums_1.ListingSort.OLDEST:
                (0, query_sort_util_1.applyQuerySortClauses)(qb, [
                    { expression: 'listing.createdAt', order: 'ASC' },
                    { expression: 'listing.id', order: 'ASC' },
                ]);
                break;
            case enums_1.ListingSort.PRICE_DESC:
                (0, query_sort_util_1.applyQuerySortClauses)(qb, [
                    { expression: 'listing.priceAmount', order: 'DESC', nulls: 'NULLS LAST' },
                    { expression: 'listing.createdAt', order: 'DESC' },
                    { expression: 'listing.id', order: 'ASC' },
                ]);
                break;
            case enums_1.ListingSort.PRICE_ASC:
                (0, query_sort_util_1.applyQuerySortClauses)(qb, [
                    { expression: 'listing.priceAmount', order: 'ASC', nulls: 'NULLS LAST' },
                    { expression: 'listing.createdAt', order: 'DESC' },
                    { expression: 'listing.id', order: 'ASC' },
                ]);
                break;
            case enums_1.ListingSort.NEWEST:
            default:
                (0, query_sort_util_1.applyQuerySortClauses)(qb, LISTING_DEFAULT_SORT);
                break;
        }
    }
    sortListingMedia(listing) {
        if (!listing.media?.length) {
            return listing;
        }
        listing.media = [...listing.media].sort((a, b) => {
            if (a.isPrimary !== b.isPrimary) {
                return a.isPrimary ? -1 : 1;
            }
            return a.order - b.order;
        });
        return listing;
    }
    withLocationNames(listing) {
        listing.provinceName = listing.province
            ? this.locationService.getProvinceName(listing.province)
            : null;
        listing.cityName = listing.city
            ? this.locationService.getCityName(listing.city)
            : null;
        return listing;
    }
    getListingApprovedTtlMs() {
        const raw = this.configService.get('LISTING_EXPIRES_AFTER_DAYS');
        const parsed = Number(raw);
        const days = Number.isFinite(parsed) && parsed > 0
            ? Math.floor(parsed)
            : listings_constants_1.DEFAULT_LISTING_EXPIRES_AFTER_DAYS;
        return days * listings_constants_1.DAY_MS;
    }
    extractKeywords(text) {
        const persianStopWords = new Set([
            'و', 'در', 'به', 'از', 'که', 'را', 'با', 'برای', 'این', 'آن', 'یک', 'است',
            'هم', 'یا', 'تا', 'اما', 'او', 'ما', 'شما', '他们', '她们', '它', '的', '了',
            'یه', 'بود', 'شد', 'شده', 'شود', 'باشد', 'دارد', 'داشت', 'می', 'نیست',
        ]);
        const normalized = text
            .toLowerCase()
            .replace(/[^\w\s\u0600-\u06FF]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        return normalized
            .split(' ')
            .filter((word) => word.length > 1 && !persianStopWords.has(word));
    }
    async getSearchSuggestions(query) {
        const limit = Math.min(query.limit ?? 10, 10);
        if (!query.q?.trim() || query.q.trim().length < 2) {
            return [];
        }
        const searchTerm = query.q.trim().toLowerCase();
        const suggestions = new Set();
        const titleSuggestions = await this.listingRepository
            .createQueryBuilder('listing')
            .select('listing.title', 'title')
            .where('listing.status = :status', { status: enums_1.ListingStatus.APPROVED })
            .andWhere('listing.isActive = :isActive', { isActive: true })
            .andWhere('listing.expiresAt IS NOT NULL')
            .andWhere('listing.expiresAt > :now', { now: new Date() })
            .andWhere('listing.title ILIKE :term', { term: `%${searchTerm}%` })
            .groupBy('listing.title')
            .orderBy('MAX(listing."isFeatured"::int)', 'DESC')
            .addOrderBy('MAX(listing."viewsCount")', 'DESC')
            .limit(limit * 3)
            .getRawMany();
        for (const row of titleSuggestions) {
            const title = row.title;
            const words = title.split(/\s+/).filter((w) => w.length > 1);
            for (const word of words) {
                if (word.toLowerCase().startsWith(searchTerm) && word.toLowerCase() !== searchTerm) {
                    suggestions.add(word);
                }
            }
            if (title.toLowerCase().includes(searchTerm)) {
                suggestions.add(title);
            }
        }
        const categorySuggestions = await this.categoryRepository
            .createQueryBuilder('category')
            .select('DISTINCT category.name', 'name')
            .where('category.name ILIKE :term', { term: `%${searchTerm}%` })
            .limit(limit * 2)
            .getRawMany();
        for (const row of categorySuggestions) {
            const name = row.name;
            if (name.toLowerCase().includes(searchTerm)) {
                suggestions.add(name);
            }
        }
        const result = Array.from(suggestions)
            .sort((a, b) => {
            const aStarts = a.toLowerCase().startsWith(searchTerm);
            const bStarts = b.toLowerCase().startsWith(searchTerm);
            if (aStarts && !bStarts)
                return -1;
            if (!aStarts && bStarts)
                return 1;
            if (a.length < b.length)
                return -1;
            if (a.length > b.length)
                return 1;
            return 0;
        })
            .slice(0, limit);
        return result;
    }
};
exports.ListingsService = ListingsService;
exports.ListingsService = ListingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Listing)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.ListingMedia)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.ListingAttributeValue)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_2.Category)),
    __param(5, (0, typeorm_1.InjectRepository)(entities_2.CategoryAttribute)),
    __param(6, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(7, (0, typeorm_1.InjectRepository)(entities_3.StoredFile)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        category_service_1.CategoryService,
        location_service_1.LocationService])
], ListingsService);
//# sourceMappingURL=listings.service.js.map