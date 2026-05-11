import { Repository } from 'typeorm';
import { FilesService } from '../files/files.service';
import { SpecialBanner } from './entities/special-banner.entity';
import { AdminSpecialBannersQueryDto, AdminRejectSpecialBannerDto, AdminUpdateSpecialBannerDto, AdminUpdateSpecialBannerExpirationDto, CreateSpecialBannerRequestDto } from './dto';
type UploadLike = {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
};
export declare class SpecialBannersService {
    private readonly repo;
    private readonly filesService;
    constructor(repo: Repository<SpecialBanner>, filesService: FilesService);
    private addDays;
    private assertCanActivateNow;
    createRequest(userId: string, dto: CreateSpecialBannerRequestDto, image: UploadLike): Promise<SpecialBanner>;
    findMyRequests(userId: string): Promise<SpecialBanner[]>;
    getActivePublic(): Promise<SpecialBanner[]>;
    adminList(query: AdminSpecialBannersQueryDto): Promise<{
        data: SpecialBanner[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    adminFindOne(id: string): Promise<SpecialBanner>;
    adminApprove(id: string): Promise<SpecialBanner>;
    adminReject(id: string, dto: AdminRejectSpecialBannerDto): Promise<SpecialBanner>;
    adminUpdate(id: string, dto: AdminUpdateSpecialBannerDto): Promise<SpecialBanner>;
    adminUpdateExpiration(id: string, dto: AdminUpdateSpecialBannerExpirationDto): Promise<SpecialBanner>;
    adminReactivate(id: string): Promise<SpecialBanner>;
}
export {};
