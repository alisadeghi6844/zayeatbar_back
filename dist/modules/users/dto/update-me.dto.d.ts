import { UserMarketSide, UserType } from '../../../common/enums';
export declare class UpdateMeDto {
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    nationalCode?: string;
    userType?: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    marketSide?: UserMarketSide;
    description?: string | null;
    businessCategoryIds?: string[];
}
