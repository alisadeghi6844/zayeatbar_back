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
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("./entities");
const entities_2 = require("../category/entities");
const user_entity_1 = require("../users/entities/user.entity");
const enums_1 = require("../../common/enums");
const entities_3 = require("../files/entities");
const location_service_1 = require("../location/location.service");
const listings_constants_1 = require("./listings.constants");
let ListingsService = class ListingsService {
    listingRepository;
    listingMediaRepository;
    listingAttributeRepository;
    categoryRepository;
    categoryAttributeRepository;
    userRepository;
    storedFileRepository;
    locationService;
    constructor(listingRepository, listingMediaRepository, listingAttributeRepository, categoryRepository, categoryAttributeRepository, userRepository, storedFileRepository, locationService) {
        this.listingRepository = listingRepository;
        this.listingMediaRepository = listingMediaRepository;
        this.listingAttributeRepository = listingAttributeRepository;
        this.categoryRepository = categoryRepository;
        this.categoryAttributeRepository = categoryAttributeRepository;
        this.userRepository = userRepository;
        this.storedFileRepository = storedFileRepository;
        this.locationService = locationService;
    }
    async create(ownerId, dto) {
        await this.ensureCategoryExists(dto.categoryId);
        this.validateLocation(dto.province, dto.city);
        this.validatePrice(dto.priceType, dto.priceAmount, dto.priceUnit);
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
            ownerId,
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
        if (query?.categoryId) {
            qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
        }
        if (query?.title) {
            qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${query.title}%` });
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
        qb.orderBy('listing.createdAt', 'DESC');
        const listings = await qb.getMany();
        return listings.map((listing) => this.enrichListing(this.withLocationNames(this.sortListingMedia(listing))));
    }
    async findAll(query) {
        await this.deactivateAllExpiredListings();
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.listingRepository
            .createQueryBuilder('listing')
            .leftJoinAndSelect('listing.category', 'category')
            .leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .where('listing.status = :status', { status: enums_1.ListingStatus.APPROVED })
            .andWhere('listing.isActive = :isActive', { isActive: true })
            .andWhere('listing.expiresAt IS NOT NULL')
            .andWhere('listing.expiresAt > :now', { now: new Date() });
        if (query.type)
            qb.andWhere('listing.type = :type', { type: query.type });
        if (query.categoryId)
            qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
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
        qb.orderBy('listing.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        return {
            data: data.map((listing) => this.enrichListing(this.sortListingMedia(listing))),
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
            .leftJoinAndSelect('listing.media', 'media')
            .leftJoinAndSelect('media.file', 'mediaFile')
            .leftJoinAndSelect('listing.attributes', 'attributes')
            .leftJoinAndSelect('attributes.attribute', 'attribute')
            .leftJoinAndSelect('attributes.option', 'attributeOption');
        if (query.type)
            qb.andWhere('listing.type = :type', { type: query.type });
        if (query.status)
            qb.andWhere('listing.status = :status', { status: query.status });
        if (query.categoryId)
            qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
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
        qb.orderBy('listing.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        return {
            data: data.map((listing) => this.enrichListing(this.sortListingMedia(listing))),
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
    async findOnePublic(id) {
        const listing = await this.loadListingById(id);
        const now = new Date();
        if (listing.status !== enums_1.ListingStatus.APPROVED ||
            !listing.isActive ||
            !listing.expiresAt ||
            listing.expiresAt <= now) {
            throw new common_1.NotFoundException('Listing not found');
        }
        return this.enrichListing(listing);
    }
    async findOneMine(ownerId, id) {
        const listing = await this.loadListingById(id);
        if (listing.ownerId !== ownerId) {
            throw new common_1.ForbiddenException('You can only view your own listing');
        }
        return this.enrichListing(this.withLocationNames(listing));
    }
    async findOneForAdmin(id) {
        return this.enrichListing(await this.loadListingById(id));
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
        this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);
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
        this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);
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
            listing.expiresAt = new Date(approvedAt.getTime() + listings_constants_1.LISTING_APPROVED_TTL_MS);
        }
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
    enrichListing(listing) {
        const now = Date.now();
        const isExpired = listing.status === enums_1.ListingStatus.APPROVED &&
            (!listing.expiresAt || now >= listing.expiresAt.getTime());
        listing.isExpired = isExpired;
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
        const files = await this.storedFileRepository.findByIds(fileIds);
        if (files.length !== fileIds.length) {
            throw new common_1.BadRequestException('Some files were not found');
        }
        const total = files.reduce((sum, f) => sum + Number(f.size), 0);
        if (total > 2 * 1024 * 1024) {
            throw new common_1.BadRequestException('Total images size must be <= 2MB');
        }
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
    async replaceListingImages(ownerId, listingId, fileIds) {
        const listing = await this.listingRepository.findOne({ where: { id: listingId } });
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.ownerId !== ownerId)
            throw new common_1.ForbiddenException('You can only edit your own listing');
        await this.listingMediaRepository.delete({
            listingId,
            mediaType: enums_1.ListingMediaType.IMAGE,
        });
        if (!fileIds.length) {
            return this.findOneById(listingId);
        }
        const files = await this.storedFileRepository.findByIds(fileIds);
        if (files.length !== fileIds.length) {
            throw new common_1.BadRequestException('Some files were not found');
        }
        const total = files.reduce((sum, f) => sum + Number(f.size), 0);
        if (total > 2 * 1024 * 1024) {
            throw new common_1.BadRequestException('Total images size must be <= 2MB');
        }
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
    validateLocation(provinceId, cityId) {
        if (!this.locationService.hasProvinceId(provinceId)) {
            throw new common_1.BadRequestException('province is invalid');
        }
        if (!this.locationService.hasCityId(cityId)) {
            throw new common_1.BadRequestException('city is invalid');
        }
        if (!this.locationService.isCityInProvince(cityId, provinceId)) {
            throw new common_1.BadRequestException('city does not belong to the selected province');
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
        listing.provinceName = this.locationService.getProvinceName(listing.province);
        listing.cityName = this.locationService.getCityName(listing.city);
        return listing;
    }
};
exports.ListingsService = ListingsService;
exports.ListingsService = ListingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Listing)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.ListingMedia)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.ListingAttributeValue)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_2.Category)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_2.CategoryAttribute)),
    __param(5, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(6, (0, typeorm_1.InjectRepository)(entities_3.StoredFile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        location_service_1.LocationService])
], ListingsService);
//# sourceMappingURL=listings.service.js.map