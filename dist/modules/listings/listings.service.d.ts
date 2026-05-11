import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Listing, ListingAttributeValue, ListingMedia } from './entities';
import { Category, CategoryAttribute } from '../category/entities';
import { CategoryService } from '../category/category.service';
import { User } from '../users/entities/user.entity';
import { AdminRejectListingDto, CreateListingDto, ListingsQueryDto, ListingsRelatedQueryDto, SearchSuggestionQueryDto, UpdateListingDto } from './dto';
import { StoredFile } from '../files/entities';
import { LocationService } from '../location/location.service';
export declare class ListingsService {
    private readonly configService;
    private readonly listingRepository;
    private readonly listingMediaRepository;
    private readonly listingAttributeRepository;
    private readonly categoryRepository;
    private readonly categoryAttributeRepository;
    private readonly userRepository;
    private readonly storedFileRepository;
    private readonly categoryService;
    private readonly locationService;
    constructor(configService: ConfigService, listingRepository: Repository<Listing>, listingMediaRepository: Repository<ListingMedia>, listingAttributeRepository: Repository<ListingAttributeValue>, categoryRepository: Repository<Category>, categoryAttributeRepository: Repository<CategoryAttribute>, userRepository: Repository<User>, storedFileRepository: Repository<StoredFile>, categoryService: CategoryService, locationService: LocationService);
    private expandCategoryFilterIds;
    create(ownerId: string, dto: CreateListingDto): Promise<Listing>;
    private createWithOwnerOrContact;
    createListingForUser(ownerUserId: string, dto: CreateListingDto): Promise<Listing>;
    createListingForUserByReference(dto: CreateListingDto, lookup: {
        adminId: string;
        userId?: string;
        phone?: string;
        companyName?: string;
    }): Promise<Listing>;
    findMine(ownerId: string, query?: ListingsQueryDto): Promise<Listing[]>;
    findAll(query: ListingsQueryDto, options?: {
        includeOwner?: boolean;
    }): Promise<{
        data: (Listing & {
            matchScore?: number;
            matchPercent?: number;
        })[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findAllForAdmin(query: ListingsQueryDto): Promise<{
        data: Listing[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOnePublic(id: string, options?: {
        includeOwner?: boolean;
    }): Promise<Listing>;
    findRelatedPublic(id: string, query: ListingsRelatedQueryDto, options?: {
        viewerAuthenticated?: boolean;
    }): Promise<{
        data: Listing[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOneMine(ownerId: string, id: string): Promise<Listing>;
    findOneForAdmin(id: string): Promise<Listing>;
    updateMyListing(ownerId: string, listingId: string, dto: UpdateListingDto): Promise<Listing>;
    updateByAdmin(listingId: string, dto: UpdateListingDto): Promise<Listing>;
    deleteMyListing(ownerId: string, listingId: string): Promise<void>;
    deleteByAdmin(listingId: string, adminId: string): Promise<void>;
    approveByAdmin(listingId: string, adminId: string): Promise<Listing>;
    refreshExpirationByAdmin(listingId: string, adminId: string, days?: number): Promise<Listing>;
    rejectByAdmin(listingId: string, adminId: string, dto: AdminRejectListingDto): Promise<Listing>;
    setHomepageVisibilityByAdmin(listingId: string, adminId: string, showOnHomePage: boolean): Promise<Listing>;
    private deactivateListingIfExpired;
    private deactivateAllExpiredListings;
    private loadListingById;
    private findOneById;
    validateRawListingImageFiles(files: Array<{
        size?: number;
    }>): void;
    private assertListingImageAggregateLimits;
    private applyPublicListingViewerPrivacy;
    private enrichListing;
    addImages(ownerId: string, listingId: string, fileIds: string[], primaryFileId?: string): Promise<Listing>;
    addImagesByAdmin(listingId: string, fileIds: string[], primaryFileId?: string): Promise<Listing>;
    replaceListingImages(ownerId: string, listingId: string, fileIds: string[]): Promise<Listing>;
    setPrimaryMedia(ownerId: string, listingId: string, fileId: string): Promise<Listing>;
    setVideo(ownerId: string, listingId: string, videoFileId: string): Promise<Listing>;
    private replaceListingAttributes;
    private ensureCategoryExists;
    private assertAdminExists;
    private validatePrice;
    private assertPriceUnitMatchesQuantityUnit;
    private validateLocation;
    private applyListingSort;
    private sortListingMedia;
    private withLocationNames;
    private getListingApprovedTtlMs;
    private extractKeywords;
    getSearchSuggestions(query: SearchSuggestionQueryDto): Promise<string[]>;
}
