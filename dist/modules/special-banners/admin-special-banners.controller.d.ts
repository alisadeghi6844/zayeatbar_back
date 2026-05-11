import { AdminRejectSpecialBannerDto, AdminSpecialBannersQueryDto, AdminUpdateSpecialBannerDto, AdminUpdateSpecialBannerExpirationDto, SpecialBannerResponseDto } from './dto';
import { SpecialBannersService } from './special-banners.service';
export declare class AdminSpecialBannersController {
    private readonly service;
    constructor(service: SpecialBannersService);
    private toFileResponse;
    private toResponse;
    list(query: AdminSpecialBannersQueryDto): Promise<{
        data: SpecialBannerResponseDto[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: string): Promise<SpecialBannerResponseDto>;
    update(id: string, dto: AdminUpdateSpecialBannerDto): Promise<SpecialBannerResponseDto>;
    approve(id: string): Promise<SpecialBannerResponseDto>;
    reject(id: string, dto: AdminRejectSpecialBannerDto): Promise<SpecialBannerResponseDto>;
    updateExpiration(id: string, dto: AdminUpdateSpecialBannerExpirationDto): Promise<SpecialBannerResponseDto>;
    reactivate(id: string): Promise<SpecialBannerResponseDto>;
}
