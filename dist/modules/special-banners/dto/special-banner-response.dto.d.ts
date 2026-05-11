import { StoredFileResponseDto } from '../../files/dto/stored-file-response.dto';
import { SpecialBannerStatus } from '../entities/special-banner.entity';
export declare class SpecialBannerResponseDto {
    id: string;
    userId: string;
    title: string;
    description: string;
    status: SpecialBannerStatus;
    rejectReason: string | null;
    startAt: Date | null;
    endAt: Date | null;
    isActive: boolean;
    image: StoredFileResponseDto;
    createdAt: Date;
    updatedAt: Date;
}
