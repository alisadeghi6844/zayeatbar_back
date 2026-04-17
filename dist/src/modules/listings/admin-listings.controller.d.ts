import type { Request } from 'express';
import { ListingsService } from './listings.service';
import { AdminRejectListingDto, ListingsQueryDto, UpdateListingDto } from './dto';
export declare class AdminListingsController {
    private readonly listingsService;
    constructor(listingsService: ListingsService);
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
    findOneForAdmin(id: string): Promise<import("./entities").Listing>;
    approve(req: Request, id: string): Promise<import("./entities").Listing>;
    updateByAdmin(id: string, dto: UpdateListingDto): Promise<import("./entities").Listing>;
    reject(req: Request, id: string, dto: AdminRejectListingDto): Promise<import("./entities").Listing>;
}
