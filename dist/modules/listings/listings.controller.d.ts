import type { Request } from 'express';
import { ListingsService } from './listings.service';
import { CreateListingDto, ListingsQueryDto, ListingsRelatedQueryDto, SearchSuggestionQueryDto, UpdateListingDto } from './dto';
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
    findAll(req: Request, query: ListingsQueryDto): Promise<{
        data: (import("./entities").Listing & {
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
    getSuggestions(query: SearchSuggestionQueryDto): Promise<string[]>;
    findOnePublic(req: Request, id: string): Promise<import("./entities").Listing>;
    relatedPublic(req: Request, id: string, query: ListingsRelatedQueryDto): Promise<{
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
