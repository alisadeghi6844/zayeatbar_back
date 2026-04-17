import { UserMarketSide, UserType } from '../../../common/enums';
export declare class RegisterDto {
    phone: string;
    password: string;
    firstName?: string;
    lastName?: string;
    userType?: UserType;
    companyName?: string;
    role?: string;
    marketSide?: UserMarketSide;
}
