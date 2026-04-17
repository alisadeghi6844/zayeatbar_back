import { Repository } from 'typeorm';
import { Listing, ListingAttributeValue, ListingMedia } from './entities';
import { Category, CategoryAttribute } from '../category/entities';
import { User } from '../users/entities/user.entity';
import { AdminRejectListingDto, CreateListingDto, ListingsQueryDto, UpdateListingDto } from './dto';
import { StoredFile } from '../files/entities';
import { LocationService } from '../location/location.service';
export declare class ListingsService {
    private readonly listingRepository;
    private readonly listingMediaRepository;
    private readonly listingAttributeRepository;
    private readonly categoryRepository;
    private readonly categoryAttributeRepository;
    private readonly userRepository;
    private readonly storedFileRepository;
    private readonly locationService;
    constructor(listingRepository: Repository<Listing>, listingMediaRepository: Repository<ListingMedia>, listingAttributeRepository: Repository<ListingAttributeValue>, categoryRepository: Repository<Category>, categoryAttributeRepository: Repository<CategoryAttribute>, userRepository: Repository<User>, storedFileRepository: Repository<StoredFile>, locationService: LocationService);
    create(ownerId: string, dto: CreateListingDto): Promise<Listing>;
    findMine(ownerId: string, query?: ListingsQueryDto): Promise<Listing[]>;
    findAll(query: ListingsQueryDto): Promise<{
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
    findOnePublic(id: string): Promise<Listing>;
    findOneMine(ownerId: string, id: string): Promise<Listing>;
    findOneForAdmin(id: string): Promise<Listing>;
    updateMyListing(ownerId: string, listingId: string, dto: UpdateListingDto): Promise<Listing>;
    updateByAdmin(listingId: string, dto: UpdateListingDto): Promise<Listing>;
    deleteMyListing(ownerId: string, listingId: string): Promise<void>;
    approveByAdmin(listingId: string, adminId: string): Promise<Listing>;
    rejectByAdmin(listingId: string, adminId: string, dto: AdminRejectListingDto): Promise<Listing>;
    private deactivateListingIfExpired;
    private deactivateAllExpiredListings;
    private loadListingById;
    private findOneById;
    private enrichListing;
    addImages(ownerId: string, listingId: string, fileIds: string[], primaryFileId?: string): Promise<Listing>;
    replaceListingImages(ownerId: string, listingId: string, fileIds: string[]): Promise<Listing>;
    setPrimaryMedia(ownerId: string, listingId: string, fileId: string): Promise<Listing>;
    setVideo(ownerId: string, listingId: string, videoFileId: string): Promise<Listing>;
    private replaceListingAttributes;
    private ensureCategoryExists;
    private assertAdminExists;
    private validatePrice;
    private validateLocation;
    private sortListingMedia;
    private withLocationNames;
}
