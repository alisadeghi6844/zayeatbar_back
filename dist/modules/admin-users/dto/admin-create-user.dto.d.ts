import { SystemRole, UserMarketSide, UserType } from '../../../common/enums';
export declare class AdminCreateUserDto {
    phone: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    userType: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    province?: string;
    city?: string;
    marketSide?: UserMarketSide;
    systemRole?: SystemRole;
}
