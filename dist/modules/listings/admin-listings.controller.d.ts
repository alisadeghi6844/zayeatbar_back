import type { Request } from 'express';
import { ListingsService } from './listings.service';
import { AdminCreateListingForUserDto, AdminRefreshExpirationDto, AdminRejectListingDto, AdminSetHomepageVisibilityDto, ListingsQueryDto, UpdateListingDto } from './dto';
import { FilesService } from '../files/files.service';
export declare class AdminListingsController {
    private readonly listingsService;
    private readonly filesService;
    constructor(listingsService: ListingsService, filesService: FilesService);
    findAllForAdmin(query: ListingsQueryDto): Promise<{
        data: import("./entities").Listing[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    createForUser(req: Request, dto: AdminCreateListingForUserDto, images?: Array<{
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }>): Promise<import("./entities").Listing>;
    findOneForAdmin(id: string): Promise<import("./entities").Listing>;
    deleteByAdmin(req: Request, id: string): Promise<{
        success: boolean;
    }>;
    approve(req: Request, id: string): Promise<import("./entities").Listing>;
    updateByAdmin(id: string, dto: UpdateListingDto): Promise<import("./entities").Listing>;
    reject(req: Request, id: string, dto: AdminRejectListingDto): Promise<import("./entities").Listing>;
    setHomepageVisibility(req: Request, id: string, dto: AdminSetHomepageVisibilityDto): Promise<import("./entities").Listing>;
    refreshExpiration(req: Request, id: string, dto: AdminRefreshExpirationDto): Promise<import("./entities").Listing>;
}
