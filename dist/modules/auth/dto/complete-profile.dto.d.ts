import { UserMarketSide, UserType } from '../../../common/enums';
export declare class CompleteProfileDto {
    firstName: string;
    lastName: string;
    province?: string;
    city?: string;
    userType?: UserType;
    companyName?: string;
    role?: string;
    marketSide?: UserMarketSide;
    description?: string;
}
