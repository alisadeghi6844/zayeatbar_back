import { PaginationDto } from '../../../common/dto/pagination.dto';
import { SpecialBannerStatus } from '../entities/special-banner.entity';
export declare class AdminSpecialBannersQueryDto extends PaginationDto {
    status?: SpecialBannerStatus;
    isActive?: boolean;
}
