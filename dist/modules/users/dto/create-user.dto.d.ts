import { UserMarketSide, UserType } from '../../../common/enums';
export declare class CreateUserDto {
    phone: string;
    password: string;
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    userType: UserType;
    companyName?: string;
    role?: string;
    marketSide?: UserMarketSide;
}
