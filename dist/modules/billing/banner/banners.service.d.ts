import { Repository } from 'typeorm';
import { BannerPosition } from '../../../common/enums';
import { CreateBannerDto } from './dto/create-banner.dto';
import { Banner } from './entities/banner.entity';
export declare class BannersService {
    private readonly repo;
    constructor(repo: Repository<Banner>);
    createBanner(userId: string, dto: CreateBannerDto): Promise<Banner>;
    getActiveBanners(position: BannerPosition): Promise<Banner[]>;
    expireBanners(): Promise<number>;
}
