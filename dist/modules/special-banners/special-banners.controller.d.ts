import type { Request } from 'express';
import { SpecialBannersService } from './special-banners.service';
import { CreateSpecialBannerRequestDto, SpecialBannerResponseDto } from './dto';
export declare class SpecialBannersController {
    private readonly service;
    constructor(service: SpecialBannersService);
    private toFileResponse;
    private toResponse;
    activePublic(): Promise<SpecialBannerResponseDto[]>;
    my(req: Request): Promise<SpecialBannerResponseDto[]>;
    create(req: Request, dto: CreateSpecialBannerRequestDto, image?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<SpecialBannerResponseDto>;
}
