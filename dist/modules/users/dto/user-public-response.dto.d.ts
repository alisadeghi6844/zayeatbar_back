import { BusinessCategoryDto } from './business-category.dto';
import { UserMarketSide, UserType } from '../../../common/enums';
export declare class UserPublicResponseDto {
    id: string;
    phone?: string;
    avatarPath?: string;
    avatar?: string;
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    provinceName?: string;
    cityName?: string;
    description?: string | null;
    userType: UserType;
    companyName?: string;
    marketSide?: UserMarketSide | null;
    businessCategoryIds?: BusinessCategoryDto[] | null;
    isVerified: boolean;
    createdAt: Date;
}
