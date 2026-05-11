import type { Request } from 'express';
import { ActiveBannersQueryDto } from './dto/active-banners-query.dto';
import { CreateBannerDto } from './dto/create-banner.dto';
import { BannersService } from './banners.service';
export declare class BannersController {
    private readonly bannersService;
    constructor(bannersService: BannersService);
    getActive(query: ActiveBannersQueryDto): Promise<import("./entities/banner.entity").Banner[]>;
    create(req: Request, dto: CreateBannerDto): Promise<import("./entities/banner.entity").Banner>;
}
