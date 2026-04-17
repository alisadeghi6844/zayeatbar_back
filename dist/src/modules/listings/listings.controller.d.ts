import type { Request } from 'express';
import { ListingsService } from './listings.service';
import { CreateListingDto, ListingsQueryDto, UpdateListingDto } from './dto';
import { FilesService } from '../files/files.service';
export declare class ListingsController {
    private readonly listingsService;
    private readonly filesService;
    constructor(listingsService: ListingsService, filesService: FilesService);
    create(req: Request, dto: CreateListingDto, images?: Array<{
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }>): Promise<import("./entities").Listing>;
    findMyListings(req: Request, query: ListingsQueryDto): Promise<import("./entities").Listing[]>;
    findAllMyListings(req: Request, query: ListingsQueryDto): Promise<import("./entities").Listing[]>;
    findOneMine(req: Request, id: string): Promise<import("./entities").Listing>;
    findAll(query: ListingsQueryDto): Promise<{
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
    findOnePublic(id: string): Promise<import("./entities").Listing>;
    updateMyListing(req: Request, id: string, dto: UpdateListingDto, images?: Array<{
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }>): Promise<import("./entities").Listing>;
    deleteMyListing(req: Request, id: string): Promise<{
        success: boolean;
    }>;
}
