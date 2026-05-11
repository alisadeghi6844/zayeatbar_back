import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { Listing, ListingAttributeValue, ListingMedia } from './entities';
import { Category, CategoryAttribute } from '../category/entities';
import { CategoryService } from '../category/category.service';
import { User } from '../users/entities/user.entity';
import {
  ListingMediaType,
  ListingPriceType,
  ListingPriceUnit,
  ListingQuantityUnit,
  ListingSort,
  ListingStatus,
  SystemRole,
  UserType,
} from '../../common/enums';
import {
  AdminRejectListingDto,
  AdminRefreshExpirationDto,
  CreateListingDto,
  ListingsQueryDto,
  ListingsRelatedQueryDto,
  SearchSuggestionQueryDto,
  UpdateListingDto,
} from './dto';
import { StoredFile } from '../files/entities';
import { LocationService } from '../location/location.service';
import {
  DAY_MS,
  DEFAULT_LISTING_EXPIRES_AFTER_DAYS,
  LISTING_IMAGE_MAX_COUNT,
  LISTING_IMAGE_MAX_TOTAL_BYTES,
} from './listings.constants';
import {
  applyAllowedQuerySort,
  applyQuerySortClauses,
  type QuerySortAllowedColumn,
} from '../../common/utils/query-sort.util';
import { normalizeIranianMobile } from '../../common/utils/iranian-phone.util';

const LISTING_DEFAULT_SORT = [
  { expression: 'listing.createdAt', order: 'DESC' as const },
  { expression: 'listing.id', order: 'ASC' as const },
];

const LISTING_ID_TB = [{ expression: 'listing.id', order: 'ASC' as const }];

const LISTING_SORTABLE_COLUMNS: Record<string, QuerySortAllowedColumn> = {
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

@Injectable()
export class ListingsService {
  constructor(
    private readonly configService: ConfigService,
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
    private readonly categoryService: CategoryService,
    private readonly locationService: LocationService,
  ) {}

  private async expandCategoryFilterIds(categoryId: string): Promise<string[]> {
    const id = categoryId?.trim();
    if (!id) return [];
    return this.categoryService.expandParentIdsToDescendants([id]);
  }

  async create(ownerId: string, dto: CreateListingDto): Promise<Listing> {
    return this.createWithOwnerOrContact(dto, { ownerId });
  }

  private async createWithOwnerOrContact(
    dto: CreateListingDto,
    contact: { ownerId?: string | null; contactPhone?: string | null; companyName?: string | null },
  ): Promise<Listing> {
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

  /** Super admin: create listing for another user (same rules as {@link create}). */
  async createListingForUser(ownerUserId: string, dto: CreateListingDto): Promise<Listing> {
    const user = await this.userRepository.findOne({ where: { id: ownerUserId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.create(ownerUserId, dto);
  }

  async createListingForUserByReference(
    dto: CreateListingDto,
    lookup: { adminId: string; userId?: string; phone?: string; companyName?: string },
  ): Promise<Listing> {
    const userId = lookup.userId?.trim();
    const phone = lookup.phone?.trim();
    const companyName = lookup.companyName?.trim();
    if (!userId && !phone) {
      throw new BadRequestException('One of userId or phone is required');
    }

    if (userId) {
      return this.createListingForUser(userId, dto);
    }

    const normalizedPhone = normalizeIranianMobile(phone!);
    if (!normalizedPhone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    const user = await this.userRepository.findOne({
      where: { phone: normalizedPhone },
      select: ['id'],
    });
    if (user) {
      return this.create(user.id, dto);
    }

    // No user selected/found: store the admin-provided contact info on the listing
    // (do NOT set ownerId to the admin).
    await this.assertAdminExists(lookup.adminId);
    if (!companyName?.trim()) {
      throw new BadRequestException('companyName is required when user is not selected');
    }
    return this.createWithOwnerOrContact(dto, {
      ownerId: null,
      contactPhone: normalizedPhone,
      companyName: companyName.trim(),
    });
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
    if (query?.priceType) qb.andWhere('listing.priceType = :priceType', { priceType: query.priceType });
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
    } else if (query?.expired === false) {
      // «فعال»: تأییدشده + isActive + بازهٔ زمانی معتبر (مثل کاتالوگ عمومی)
      qb.andWhere('listing.status = :approved', { approved: ListingStatus.APPROVED })
        .andWhere('listing.isActive = :active', { active: true })
        .andWhere('listing.expiresAt IS NOT NULL')
        .andWhere('listing.expiresAt > :now', { now });
    }

    this.applyListingSort(qb, query ?? ({} as ListingsQueryDto));

    const listings = await qb.getMany();
    return listings.map((listing) =>
      this.enrichListing(this.withLocationNames(this.sortListingMedia(listing))),
    );
  }

  async findAll(
    query: ListingsQueryDto,
    options?: { includeOwner?: boolean },
  ): Promise<{
    data: (Listing & { matchScore?: number; matchPercent?: number })[];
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
    const publicQuery: ListingsQueryDto = {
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
      .where('listing.status = :status', { status: ListingStatus.APPROVED })
      .andWhere('listing.isActive = :isActive', { isActive: true })
      .andWhere('listing.expiresAt IS NOT NULL')
      .andWhere('listing.expiresAt > :now', { now: new Date() });

    if (publicQuery.type) qb.andWhere('listing.type = :type', { type: publicQuery.type });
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
    if (publicQuery.unit) qb.andWhere('listing.unit = :unit', { unit: publicQuery.unit });
    if (publicQuery.priceUnit) {
      qb.andWhere('listing.priceUnit = :priceUnit', { priceUnit: publicQuery.priceUnit });
    }
    if (publicQuery.currency !== undefined) {
      const c = String(publicQuery.currency).trim();
      if (c) qb.andWhere('listing.currency = :currency', { currency: c });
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

      const keywordConditions: string[] = [];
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

      qb.addSelect(
        `(${keywordConditions.join(' + ')})`,
        'match_score',
      );
      qb.addSelect(
        `LEAST(100, (${keywordConditions.join(' + ')}) * 100.0 / NULLIF(${maxPossibleScore}, 0))`,
        'match_percent',
      );

      qb.andWhere(`(${keywordConditions.join(' + ')}) >= :minScore`, { minScore: minRequiredScore });

      qb.orderBy('match_score', 'DESC')
        .addOrderBy('listing.isFeatured', 'DESC')
        .addOrderBy('listing.createdAt', 'DESC')
        .addOrderBy('listing.id', 'ASC');
    } else {
      this.applyListingSort(qb, publicQuery);
    }

    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit) || 1;

    const viewerAuthenticated = !!options?.includeOwner;
    return {
      data: data.map((listing) => {
        const row = this.enrichListing(
          this.withLocationNames(this.sortListingMedia(listing)),
        ) as Listing & { matchScore?: number; matchPercent?: number };
        this.applyPublicListingViewerPrivacy(row, viewerAuthenticated);
        if (hasSearchQuery && keywords?.length) {
          row.matchScore = (listing as any).match_score ?? 0;
          row.matchPercent = Math.round((listing as any).match_percent ?? 0);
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
      .leftJoinAndSelect('category.parent', 'parentCategory')
      .leftJoinAndSelect('listing.media', 'media')
      .leftJoinAndSelect('media.file', 'mediaFile')
      .leftJoinAndSelect('listing.attributes', 'attributes')
      .leftJoinAndSelect('attributes.attribute', 'attribute')
      .leftJoinAndSelect('attributes.option', 'attributeOption');

    if (query.type) qb.andWhere('listing.type = :type', { type: query.type });
    if (query.status) qb.andWhere('listing.status = :status', { status: query.status });
    if (query.priceType) qb.andWhere('listing.priceType = :priceType', { priceType: query.priceType });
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
    if (query.city !== undefined) qb.andWhere('listing.city = :city', { city: String(query.city) });
    if (query.province !== undefined) {
      qb.andWhere('listing.province = :province', {
        province: String(query.province),
      });
    }
    if (query.title) {
      qb.andWhere('listing.title ILIKE :titleSearch', { titleSearch: `%${query.title}%` });
    }
    if (query.unit) qb.andWhere('listing.unit = :unit', { unit: query.unit });
    if (query.priceUnit) {
      qb.andWhere('listing.priceUnit = :priceUnit', { priceUnit: query.priceUnit });
    }
    if (query.currency !== undefined) {
      const c = String(query.currency).trim();
      if (c) qb.andWhere('listing.currency = :currency', { currency: c });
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
      data: data.map((listing) =>
        this.enrichListing(this.withLocationNames(this.sortListingMedia(listing))),
      ),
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

  async findOnePublic(
    id: string,
    options?: { includeOwner?: boolean },
  ): Promise<Listing> {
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
    const out = this.enrichListing(
      this.withLocationNames(this.sortListingMedia(listing)),
    );
    this.applyPublicListingViewerPrivacy(out, !!options?.includeOwner);
    return out;
  }

  async findRelatedPublic(
    id: string,
    query: ListingsRelatedQueryDto,
    options?: { viewerAuthenticated?: boolean },
  ): Promise<{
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
    const current = await this.findOnePublic(id, { includeOwner: false });
    const page = query.page ?? 1;
    const limit = query.limit ?? 8;
    const now = new Date();

    const relatedCategoryIds =
      await this.categoryService.getSelfAncestorsAndDescendantsIds(
        current.categoryId,
      );

    const qb = this.listingRepository
      .createQueryBuilder('listing')
      .leftJoinAndSelect('listing.category', 'category')
      .leftJoinAndSelect('listing.media', 'media')
      .leftJoinAndSelect('media.file', 'mediaFile')
      .where('listing.id != :id', { id: current.id })
      .andWhere('listing.status = :status', { status: ListingStatus.APPROVED })
      .andWhere('listing.isActive = :active', { active: true })
      .andWhere('listing.expiresAt IS NOT NULL')
      .andWhere('listing.expiresAt > :now', { now });

    // Core similarity gate (OR): same category branch / type / location / price type.
    qb.andWhere(
      new Brackets((similarQb) => {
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
      }),
    );

    const hasPriceWindow =
      current.priceType === ListingPriceType.FIXED &&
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

    // Weighted relevance score to rank related listings deterministically.
    qb.addSelect(
      `(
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
      )`,
      'related_score',
    )
      .setParameter('scoreCategoryId', current.categoryId)
      .setParameter('relatedCategoryIds', relatedCategoryIds)
      .setParameter('scoreType', current.type)
      .setParameter('scorePriceType', current.priceType)
      .setParameter('usePriceWindow', hasPriceWindow)
      .setParameter('fixedPriceType', ListingPriceType.FIXED)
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

  async findOneMine(ownerId: string, id: string): Promise<Listing> {
    const listing = await this.loadListingById(id);
    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only view your own listing');
    }
    return this.enrichListing(this.withLocationNames(listing));
  }

  async findOneForAdmin(id: string): Promise<Listing> {
    return this.enrichListing(this.withLocationNames(await this.loadListingById(id)));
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
    const nextUnit = dto.unit ?? listing.unit;
    this.validatePrice(nextPriceType, nextPriceAmount, nextPriceUnit);
    this.assertPriceUnitMatchesQuantityUnit(nextUnit, nextPriceType, nextPriceUnit);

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

  async deleteByAdmin(listingId: string, adminId: string): Promise<void> {
    await this.assertAdminExists(adminId);
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) {
      throw new NotFoundException('Listing not found');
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
    // Only first approval sets the expiry window; re-approval after user edit keeps existing expiresAt.
    if (!listing.expiresAt) {
      listing.publishedAt = approvedAt;
      listing.expiresAt = new Date(approvedAt.getTime() + this.getListingApprovedTtlMs());
    }
    await this.listingRepository.save(listing);
    return this.findOneById(listing.id);
  }

  async refreshExpirationByAdmin(
    listingId: string,
    adminId: string,
    days?: number,
  ): Promise<Listing> {
    await this.assertAdminExists(adminId);
    const listing = await this.loadListingById(listingId);

    if (listing.status !== ListingStatus.APPROVED) {
      throw new BadRequestException('فقط آگهی‌های تأیید شده قابل تمدید هستند');
    }

    let ttlMs: number;
    if (days !== undefined && days > 0) {
      ttlMs = days * 24 * 60 * 60 * 1000;
    } else {
      ttlMs = this.getListingApprovedTtlMs();
    }

    const now = new Date();
    listing.expiresAt = new Date(now.getTime() + ttlMs);
    listing.isActive = true;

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

  async setHomepageVisibilityByAdmin(
    listingId: string,
    adminId: string,
    showOnHomePage: boolean,
  ): Promise<Listing> {
    await this.assertAdminExists(adminId);
    const listing = await this.loadListingById(listingId);
    listing.showOnHomePage = showOnHomePage;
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
      throw new NotFoundException('Listing not found');
    }
    await this.deactivateListingIfExpired(listing);
    return this.sortListingMedia(listing);
  }

  private async findOneById(id: string): Promise<Listing> {
    const listing = await this.loadListingById(id);
    return this.enrichListing(listing);
  }

  /**
   * Validates multipart image buffers before saving files (same rules as {@link addImages} for a new batch).
   */
  validateRawListingImageFiles(files: Array<{ size?: number }>): void {
    this.assertListingImageAggregateLimits(0, 0, files);
  }

  private assertListingImageAggregateLimits(
    priorImageCount: number,
    priorImageBytes: number,
    incoming: Array<{ size?: number | string }>,
  ): void {
    const incomingCount = incoming.length;
    if (priorImageCount + incomingCount > LISTING_IMAGE_MAX_COUNT) {
      throw new BadRequestException(
        `At most ${LISTING_IMAGE_MAX_COUNT} images are allowed per listing`,
      );
    }
    const incomingBytes = incoming.reduce((sum, f) => sum + Number(f.size ?? 0), 0);
    if (priorImageBytes + incomingBytes > LISTING_IMAGE_MAX_TOTAL_BYTES) {
      throw new BadRequestException(
        `Total size of all listing images must be ${LISTING_IMAGE_MAX_TOTAL_BYTES / (1024 * 1024)}MB or less`,
      );
    }
  }

  /**
   * Guests: omit `owner` (and thus account phone). Also omit listing `contactPhone`.
   * Authenticated viewers: include both when present on the loaded entity.
   */
  private applyPublicListingViewerPrivacy(listing: Listing, viewerAuthenticated: boolean): void {
    if (!viewerAuthenticated) {
      Reflect.deleteProperty(listing as object, 'owner');
      Reflect.deleteProperty(listing as object, 'contactPhone');
    }
  }

  /** Computed from status + expiresAt; attached on listing for JSON responses. */
  private enrichListing(listing: Listing): Listing {
    const now = Date.now();
    const isExpired =
      listing.status === ListingStatus.APPROVED &&
      (!listing.expiresAt || now >= listing.expiresAt.getTime());
    (listing as Listing & { isExpired: boolean }).isExpired = isExpired;

    // Keep API response consistent for frontend:
    // If admin created a listing without selecting/finding a user, we still expose `owner`
    // with the same shape used in the normal flow (at least `phone` + `companyName`).
    if (!listing.owner && listing.contactPhone) {
      (listing as any).owner = {
        id: null,
        phone: listing.contactPhone,
        companyName: listing.companyName ?? null,
        firstName: null,
        lastName: null,
        userType: UserType.INDIVIDUAL,
      };
    }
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

    const existingImages = await this.listingMediaRepository.find({
      where: { listingId, mediaType: ListingMediaType.IMAGE },
      relations: ['file'],
    });
    const priorImageCount = existingImages.length;
    const priorImageBytes = existingImages.reduce(
      (sum, m) => sum + Number(m.file?.size ?? 0),
      0,
    );

    const files = await this.storedFileRepository.findByIds(fileIds as any);
    if (files.length !== fileIds.length) {
      throw new BadRequestException('Some files were not found');
    }

    this.assertListingImageAggregateLimits(priorImageCount, priorImageBytes, files);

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

  async addImagesByAdmin(
    listingId: string,
    fileIds: string[],
    primaryFileId?: string,
  ): Promise<Listing> {
    const listing = await this.listingRepository.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing not found');
    if (!fileIds.length) {
      throw new BadRequestException('No image fileIds provided');
    }

    const existingImages = await this.listingMediaRepository.find({
      where: { listingId, mediaType: ListingMediaType.IMAGE },
      relations: ['file'],
    });
    const priorImageCount = existingImages.length;
    const priorImageBytes = existingImages.reduce(
      (sum, m) => sum + Number(m.file?.size ?? 0),
      0,
    );
    const files = await this.storedFileRepository.findByIds(fileIds as any);
    if (files.length !== fileIds.length) {
      throw new BadRequestException('Some files were not found');
    }
    this.assertListingImageAggregateLimits(priorImageCount, priorImageBytes, files);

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
    await this.listingMediaRepository.update(
      { listingId },
      { isPrimary: false },
    );
    await this.listingMediaRepository.update(
      { listingId, fileId: primary },
      { isPrimary: true },
    );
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

    if (!fileIds.length) {
      await this.listingMediaRepository.delete({
        listingId,
        mediaType: ListingMediaType.IMAGE,
      } as any);
      return this.findOneById(listingId);
    }

    const files = await this.storedFileRepository.findByIds(fileIds as any);
    if (files.length !== fileIds.length) {
      throw new BadRequestException('Some files were not found');
    }

    this.assertListingImageAggregateLimits(0, 0, files);

    await this.listingMediaRepository.delete({
      listingId,
      mediaType: ListingMediaType.IMAGE,
    } as any);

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

  /**
   * When price is FIXED, `priceUnit` must match listing quantity `unit`
   * (NUMBER → *_PER_NUMBER, TON → *_PER_TON, KILOGRAM → TOMAN_PER_KILOGRAM).
   */
  private assertPriceUnitMatchesQuantityUnit(
    quantityUnit: ListingQuantityUnit,
    priceType: ListingPriceType,
    priceUnit: ListingPriceUnit | null | undefined,
  ): void {
    if (priceType !== ListingPriceType.FIXED) {
      return;
    }
    if (priceUnit === null || priceUnit === undefined) {
      return;
    }

    const perNumber = new Set<ListingPriceUnit>([
      ListingPriceUnit.TOMAN_PER_NUMBER,
      ListingPriceUnit.DOLLAR_PER_NUMBER,
      ListingPriceUnit.EURO_PER_NUMBER,
    ]);
    const perTon = new Set<ListingPriceUnit>([
      ListingPriceUnit.TOMAN_PER_TON,
      ListingPriceUnit.DOLLAR_PER_TON,
      ListingPriceUnit.EURO_PER_TON,
    ]);
    const perKg = new Set<ListingPriceUnit>([ListingPriceUnit.TOMAN_PER_KILOGRAM]);

    if (quantityUnit === ListingQuantityUnit.NUMBER) {
      if (!perNumber.has(priceUnit)) {
        throw new BadRequestException(
          'When unit is NUMBER, priceUnit must be TOMAN_PER_NUMBER, DOLLAR_PER_NUMBER, or EURO_PER_NUMBER',
        );
      }
      return;
    }
    if (quantityUnit === ListingQuantityUnit.TON) {
      if (!perTon.has(priceUnit)) {
        throw new BadRequestException(
          'When unit is TON, priceUnit must be TOMAN_PER_TON, DOLLAR_PER_TON, or EURO_PER_TON',
        );
      }
      return;
    }
    if (quantityUnit === ListingQuantityUnit.KILOGRAM) {
      if (!perKg.has(priceUnit)) {
        throw new BadRequestException('When unit is KILOGRAM, priceUnit must be TOMAN_PER_KILOGRAM');
      }
    }
  }

  private validateLocation(
    provinceId: string | null | undefined,
    cityId: string | null | undefined,
  ): void {
    const p = provinceId?.trim() ?? '';
    const c = cityId?.trim() ?? '';
    if (!p && !c) {
      return;
    }
    if (!p || !c) {
      throw new BadRequestException('province and city must both be set together');
    }
    if (!this.locationService.hasProvinceId(p)) {
      throw new BadRequestException('province is invalid');
    }
    if (!this.locationService.hasCityId(c)) {
      throw new BadRequestException('city is invalid');
    }
    if (!this.locationService.isCityInProvince(c, p)) {
      throw new BadRequestException('city does not belong to the selected province');
    }
  }

  private applyListingSort(qb: SelectQueryBuilder<Listing>, query: ListingsQueryDto): void {
    if (query.sortBy?.trim()) {
      applyAllowedQuerySort(qb, {
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        allowedColumns: LISTING_SORTABLE_COLUMNS,
        defaultSort: LISTING_DEFAULT_SORT,
      });
      return;
    }

    const s = query.sort ?? ListingSort.NEWEST;
    switch (s) {
      case ListingSort.OLDEST:
        applyQuerySortClauses(qb, [
          { expression: 'listing.createdAt', order: 'ASC' },
          { expression: 'listing.id', order: 'ASC' },
        ]);
        break;
      case ListingSort.PRICE_DESC:
        applyQuerySortClauses(qb, [
          { expression: 'listing.priceAmount', order: 'DESC', nulls: 'NULLS LAST' },
          { expression: 'listing.createdAt', order: 'DESC' },
          { expression: 'listing.id', order: 'ASC' },
        ]);
        break;
      case ListingSort.PRICE_ASC:
        applyQuerySortClauses(qb, [
          { expression: 'listing.priceAmount', order: 'ASC', nulls: 'NULLS LAST' },
          { expression: 'listing.createdAt', order: 'DESC' },
          { expression: 'listing.id', order: 'ASC' },
        ]);
        break;
      case ListingSort.NEWEST:
      default:
        applyQuerySortClauses(qb, LISTING_DEFAULT_SORT);
        break;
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
    (listing as any).provinceName = listing.province
      ? this.locationService.getProvinceName(listing.province)
      : null;
    (listing as any).cityName = listing.city
      ? this.locationService.getCityName(listing.city)
      : null;
    return listing;
  }

  /**
   * Reads listing TTL from env: LISTING_EXPIRES_AFTER_DAYS.
   * Falls back to default when unset/invalid.
   */
  private getListingApprovedTtlMs(): number {
    const raw = this.configService.get<string>('LISTING_EXPIRES_AFTER_DAYS');
    const parsed = Number(raw);
    const days =
      Number.isFinite(parsed) && parsed > 0
        ? Math.floor(parsed)
        : DEFAULT_LISTING_EXPIRES_AFTER_DAYS;
    return days * DAY_MS;
  }

  private extractKeywords(text: string): string[] {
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

  async getSearchSuggestions(query: SearchSuggestionQueryDto): Promise<string[]> {
    const limit = Math.min(query.limit ?? 10, 10);

    if (!query.q?.trim() || query.q.trim().length < 2) {
      return [];
    }

    const searchTerm = query.q.trim().toLowerCase();
    const suggestions = new Set<string>();

    const titleSuggestions = await this.listingRepository
      .createQueryBuilder('listing')
      .select('listing.title', 'title')
      .where('listing.status = :status', { status: ListingStatus.APPROVED })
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
      const title = row.title as string;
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
      const name = row.name as string;
      if (name.toLowerCase().includes(searchTerm)) {
        suggestions.add(name);
      }
    }

    const result = Array.from(suggestions)
      .sort((a, b) => {
        const aStarts = a.toLowerCase().startsWith(searchTerm);
        const bStarts = b.toLowerCase().startsWith(searchTerm);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        if (a.length < b.length) return -1;
        if (a.length > b.length) return 1;
        return 0;
      })
      .slice(0, limit);

    return result;
  }
}
