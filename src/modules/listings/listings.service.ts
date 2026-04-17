import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing, ListingAttributeValue, ListingMedia } from './entities';
import { Category, CategoryAttribute } from '../category/entities';
import { User } from '../users/entities/user.entity';
import {
  ListingMediaType,
  ListingPriceType,
  ListingPriceUnit,
  ListingStatus,
  SystemRole,
} from '../../common/enums';
import {
  AdminRejectListingDto,
  CreateListingDto,
  ListingsQueryDto,
  UpdateListingDto,
} from './dto';
import { StoredFile } from '../files/entities';
import { LocationService } from '../location/location.service';
import { LISTING_APPROVED_TTL_MS } from './listings.constants';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(Listing)
    private readonly listingRepository: Repository<Listing>,
    @InjectRepository(ListingMedia)
    private readonly listingMediaRepository: Repository<ListingMedia>,
    @InjectRepository(ListingAttributeValue)
    private readonly listingAttributeRepository: Repository<ListingAttributeValue>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(CategoryAttribute)
    private readonly categoryAttributeRepository: Repository<CategoryAttribute>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(StoredFile)
    private readonly storedFileRepository: Repository<StoredFile>,
    private readonly locationService: LocationService,
  ) {}

  async create(ownerId: string, dto: CreateListingDto): Promise<Listing> {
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
      status: ListingStatus.PENDING,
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

  async findMine(ownerId: string, query?: ListingsQueryDto): Promise<Listing[]> {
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

    if (query?.type) qb.andWhere('listing.type = :type', { type: query.type });
    if (query?.status) qb.andWhere('listing.status = :status', { status: query.status });
    if (query?.categoryId) {
      qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
    }
    if (query?.title) {
      qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${query.title}%` });
    }

    const now = new Date();
    if (query?.expired === true) {
      qb.andWhere('listing.expiresAt IS NOT NULL').andWhere('listing.expiresAt <= :now', { now });
    } else if (query?.expired === false) {
      // «فعال»: تأییدشده + isActive + بازهٔ زمانی معتبر (مثل کاتالوگ عمومی)
      qb.andWhere('listing.status = :approved', { approved: ListingStatus.APPROVED })
        .andWhere('listing.isActive = :active', { active: true })
        .andWhere('listing.expiresAt IS NOT NULL')
        .andWhere('listing.expiresAt > :now', { now });
    }

    qb.orderBy('listing.createdAt', 'DESC');

    const listings = await qb.getMany();
    return listings.map((listing) =>
      this.enrichListing(this.withLocationNames(this.sortListingMedia(listing))),
    );
  }

  async findAll(query: ListingsQueryDto): Promise<{
    data: Listing[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    await this.deactivateAllExpiredListings();
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.listingRepository
      .createQueryBuilder('listing')
      .leftJoinAndSelect('listing.category', 'category')
      .leftJoinAndSelect('listing.media', 'media')
      .leftJoinAndSelect('media.file', 'mediaFile')
      .where('listing.status = :status', { status: ListingStatus.APPROVED })
      .andWhere('listing.isActive = :isActive', { isActive: true })
      .andWhere('listing.expiresAt IS NOT NULL')
      .andWhere('listing.expiresAt > :now', { now: new Date() });

    if (query.type) qb.andWhere('listing.type = :type', { type: query.type });
    if (query.categoryId) qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
    if (query.city !== undefined) qb.andWhere('listing.city = :city', { city: String(query.city) });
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

  async findAllForAdmin(query: ListingsQueryDto): Promise<{
    data: Listing[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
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

    if (query.type) qb.andWhere('listing.type = :type', { type: query.type });
    if (query.status) qb.andWhere('listing.status = :status', { status: query.status });
    if (query.categoryId) qb.andWhere('listing.categoryId = :categoryId', { categoryId: query.categoryId });
    if (query.city !== undefined) qb.andWhere('listing.city = :city', { city: String(query.city) });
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

  async findOnePublic(id: string): Promise<Listing> {
    const listing = await this.loadListingById(id);
    const now = new Date();
    if (
      listing.status !== ListingStatus.APPROVED ||
      !listing.isActive ||
      !listing.expiresAt ||
      listing.expiresAt <= now
    ) {
      throw new NotFoundException('Listing not found');
    }
    return this.enrichListing(listing);
  }

  async findOneMine(ownerId: string, id: string): Promise<Listing> {
    const listing = await this.loadListingById(id);
    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only view your own listing');
    }
    return this.enrichListing(this.withLocationNames(listing));
  }

  async findOneForAdmin(id: string): Promise<Listing> {
    return this.enrichListing(await this.loadListingById(id));
  }

  async updateMyListing(ownerId: string, listingId: string, dto: UpdateListingDto): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only edit your own listing');
    }
    if (dto.categoryId) {
      await this.ensureCategoryExists(dto.categoryId);
    }

    const nextProvince = dto.province ?? listing.province;
    const nextCity = dto.city ?? listing.city;
    this.validateLocation(nextProvince, nextCity);

    const nextPriceType = dto.priceType ?? listing.priceType;
    const nextPriceAmount =
      dto.priceAmount !== undefined ? dto.priceAmount : listing.priceAmount;
    const nextPriceUnit =
      dto.priceUnit !== undefined ? dto.priceUnit : listing.priceUnit;
    this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);

    const { attributes: _attr, images: _img, ...listingPatch } = dto;
    Object.assign(listing, {
      ...listingPatch,
      quantity: dto.quantity !== undefined ? String(dto.quantity) : listing.quantity,
      province: dto.province !== undefined ? String(dto.province) : listing.province,
      city: dto.city !== undefined ? String(dto.city) : listing.city,
      status: ListingStatus.PENDING,
      rejectReason: null,
      reviewedAt: null,
      reviewedByAdminId: null,
      // Keep publishedAt / expiresAt: validity is fixed at first approval only, not extended on edit.
    });
    const saved = await this.listingRepository.save(listing);

    if (dto.attributes !== undefined) {
      await this.replaceListingAttributes(saved.id, saved.categoryId, dto.attributes ?? []);
    }
    return this.findOneById(saved.id);
  }

  async updateByAdmin(listingId: string, dto: UpdateListingDto): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    if (dto.categoryId) {
      await this.ensureCategoryExists(dto.categoryId);
    }

    const nextProvince = dto.province ?? listing.province;
    const nextCity = dto.city ?? listing.city;
    this.validateLocation(nextProvince, nextCity);

    const nextPriceType = dto.priceType ?? listing.priceType;
    const nextPriceAmount =
      dto.priceAmount !== undefined ? dto.priceAmount : listing.priceAmount;
    const nextPriceUnit =
      dto.priceUnit !== undefined ? dto.priceUnit : listing.priceUnit;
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

  async deleteMyListing(ownerId: string, listingId: string): Promise<void> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete your own listing');
    }
    await this.listingRepository.delete(listingId);
  }

  async approveByAdmin(listingId: string, adminId: string): Promise<Listing> {
    await this.assertAdminExists(adminId);
    const listing = await this.loadListingById(listingId);
    const approvedAt = new Date();
    listing.status = ListingStatus.APPROVED;
    listing.rejectReason = null;
    listing.reviewedAt = approvedAt;
    listing.reviewedByAdminId = adminId;
    // Only first approval sets the 7-day window; re-approval after user edit keeps existing expiresAt.
    if (!listing.expiresAt) {
      listing.publishedAt = approvedAt;
      listing.expiresAt = new Date(approvedAt.getTime() + LISTING_APPROVED_TTL_MS);
    }
    await this.listingRepository.save(listing);
    return this.findOneById(listing.id);
  }

  async rejectByAdmin(
    listingId: string,
    adminId: string,
    dto: AdminRejectListingDto,
  ): Promise<Listing> {
    await this.assertAdminExists(adminId);
    const listing = await this.loadListingById(listingId);
    listing.status = ListingStatus.REJECTED;
    listing.rejectReason = dto.reason.trim();
    listing.reviewedAt = new Date();
    listing.reviewedByAdminId = adminId;
    listing.publishedAt = null;
    listing.expiresAt = null;
    await this.listingRepository.save(listing);
    return this.findOneById(listing.id);
  }

  /** Persist isActive=false when expiresAt has passed (lazy sync). */
  private async deactivateListingIfExpired(listing: Listing): Promise<void> {
    const now = new Date();
    if (!listing.expiresAt || listing.expiresAt > now || !listing.isActive) {
      return;
    }
    await this.listingRepository.update({ id: listing.id }, { isActive: false });
    listing.isActive = false;
  }

  private async deactivateAllExpiredListings(): Promise<void> {
    const now = new Date();
    await this.listingRepository
      .createQueryBuilder()
      .update(Listing)
      .set({ isActive: false })
      .where('expiresAt IS NOT NULL')
      .andWhere('expiresAt <= :now', { now })
      .andWhere('isActive = :active', { active: true })
      .execute();
  }

  private async loadListingById(id: string): Promise<Listing> {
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
      throw new NotFoundException('Listing not found');
    }
    await this.deactivateListingIfExpired(listing);
    return this.sortListingMedia(listing);
  }

  private async findOneById(id: string): Promise<Listing> {
    const listing = await this.loadListingById(id);
    return this.enrichListing(listing);
  }

  /** Computed from status + expiresAt; attached on listing for JSON responses. */
  private enrichListing(listing: Listing): Listing {
    const now = Date.now();
    const isExpired =
      listing.status === ListingStatus.APPROVED &&
      (!listing.expiresAt || now >= listing.expiresAt.getTime());
    (listing as Listing & { isExpired: boolean }).isExpired = isExpired;
    return listing;
  }

  async addImages(
    ownerId: string,
    listingId: string,
    fileIds: string[],
    primaryFileId?: string,
  ): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.ownerId !== ownerId) throw new ForbiddenException('You can only edit your own listing');

    if (!fileIds.length) {
      throw new BadRequestException('No image fileIds provided');
    }

    const files = await this.storedFileRepository.findByIds(fileIds as any);
    if (files.length !== fileIds.length) {
      throw new BadRequestException('Some files were not found');
    }

    const total = files.reduce((sum, f) => sum + Number(f.size), 0);
    if (total > 2 * 1024 * 1024) {
      throw new BadRequestException('Total images size must be <= 2MB');
    }

    const nextOrderBase = await this.listingMediaRepository.count({
      where: { listingId },
    });

    const rows = files.map((f, idx) =>
      this.listingMediaRepository.create({
        listingId,
        fileId: f.id,
        mediaType: ListingMediaType.IMAGE,
        isPrimary: false,
        order: nextOrderBase + idx,
      }),
    );
    await this.listingMediaRepository.save(rows);

    const primary = primaryFileId ?? fileIds[0];
    await this.setPrimaryMedia(ownerId, listingId, primary);

    return this.findOneById(listingId);
  }

  /**
   * Replaces all listing images. Pass empty fileIds to remove every image (VIDEO rows are kept).
   */
  async replaceListingImages(
    ownerId: string,
    listingId: string,
    fileIds: string[],
  ): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.ownerId !== ownerId) throw new ForbiddenException('You can only edit your own listing');

    await this.listingMediaRepository.delete({
      listingId,
      mediaType: ListingMediaType.IMAGE,
    } as any);

    if (!fileIds.length) {
      return this.findOneById(listingId);
    }

    const files = await this.storedFileRepository.findByIds(fileIds as any);
    if (files.length !== fileIds.length) {
      throw new BadRequestException('Some files were not found');
    }

    const total = files.reduce((sum, f) => sum + Number(f.size), 0);
    if (total > 2 * 1024 * 1024) {
      throw new BadRequestException('Total images size must be <= 2MB');
    }

    const rows = files.map((f, idx) =>
      this.listingMediaRepository.create({
        listingId,
        fileId: f.id,
        mediaType: ListingMediaType.IMAGE,
        isPrimary: false,
        order: idx,
      }),
    );
    await this.listingMediaRepository.save(rows);

    await this.setPrimaryMedia(ownerId, listingId, fileIds[0]);
    return this.findOneById(listingId);
  }

  async setPrimaryMedia(ownerId: string, listingId: string, fileId: string): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.ownerId !== ownerId) throw new ForbiddenException('You can only edit your own listing');

    const target = await this.listingMediaRepository.findOne({
      where: { listingId, fileId },
    });
    if (!target) throw new NotFoundException('Media not found');

    await this.listingMediaRepository.update(
      { listingId },
      { isPrimary: false },
    );
    await this.listingMediaRepository.update(
      { id: target.id },
      { isPrimary: true },
    );

    return this.findOneById(listingId);
  }

  async setVideo(
    ownerId: string,
    listingId: string,
    videoFileId: string,
  ): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.ownerId !== ownerId) throw new ForbiddenException('You can only edit your own listing');

    const file = await this.storedFileRepository.findOne({ where: { id: videoFileId } });
    if (!file) throw new BadRequestException('Video file not found');
    if (Number(file.size) > 6 * 1024 * 1024) {
      throw new BadRequestException('Video size must be <= 6MB');
    }

    await this.listingMediaRepository.delete({ listingId, mediaType: ListingMediaType.VIDEO } as any);

    const row = this.listingMediaRepository.create({
      listingId,
      fileId: file.id,
      mediaType: ListingMediaType.VIDEO,
      isPrimary: false,
      order: 0,
    });
    await this.listingMediaRepository.save(row);
    return this.findOneById(listingId);
  }

  private async replaceListingAttributes(
    listingId: string,
    categoryId: string,
    attributes: Array<{
      attributeId: string;
      optionId?: string | null;
      valueText?: string | null;
      valueNumber?: number | null;
      valueBoolean?: boolean | null;
      valueJson?: Record<string, unknown> | null;
    }>,
  ): Promise<void> {
    // For now we only ensure uniqueness per listing and reset the set on update.
    await this.listingAttributeRepository.delete({ listingId } as any);

    if (!attributes.length) return;

    // Minimal validation: ensure attributes belong to the selected category.
    const validAttributeIds = new Set(
      (
        await this.categoryAttributeRepository.find({
          where: { categoryId },
          select: ['id'],
        })
      ).map((a) => a.id),
    );

    const rows = attributes.map((a) => {
      if (!validAttributeIds.has(a.attributeId)) {
        throw new BadRequestException('One or more attributes do not belong to the selected category');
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

  private async ensureCategoryExists(categoryId: string): Promise<void> {
    const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
    if (!category) {
      throw new BadRequestException('Category not found');
    }
  }

  private async assertAdminExists(adminId: string): Promise<void> {
    const admin = await this.userRepository.findOne({
      where: { id: adminId },
      select: ['id', 'systemRole'],
    });
    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }
    if (admin.systemRole !== SystemRole.ADMIN && admin.systemRole !== SystemRole.SUPER_ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
  }

  private validatePrice(
    priceType: ListingPriceType,
    priceAmount: number | null | undefined,
    priceUnit: ListingPriceUnit | null | undefined,
  ): void {
    if (priceType === ListingPriceType.FIXED) {
      if (priceAmount === null || priceAmount === undefined) {
        throw new BadRequestException('priceAmount is required when priceType is FIXED');
      }
      if (priceUnit === null || priceUnit === undefined) {
        throw new BadRequestException('priceUnit is required when priceType is FIXED');
      }
      if (Number(priceAmount) < 0) {
        throw new BadRequestException('priceAmount cannot be negative');
      }
      return;
    }

    if (priceAmount !== null && priceAmount !== undefined && Number(priceAmount) < 0) {
      throw new BadRequestException('priceAmount cannot be negative');
    }
  }

  private validateLocation(provinceId: string, cityId: string): void {
    if (!this.locationService.hasProvinceId(provinceId)) {
      throw new BadRequestException('province is invalid');
    }
    if (!this.locationService.hasCityId(cityId)) {
      throw new BadRequestException('city is invalid');
    }
    if (!this.locationService.isCityInProvince(cityId, provinceId)) {
      throw new BadRequestException('city does not belong to the selected province');
    }
  }

  private sortListingMedia(listing: Listing): Listing {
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

  private withLocationNames(listing: Listing): Listing {
    // Keep DB fields as IDs, but also provide human-readable names for API consumers.
    (listing as any).provinceName = this.locationService.getProvinceName(listing.province);
    (listing as any).cityName = this.locationService.getCityName(listing.city);
    return listing;
  }
}
