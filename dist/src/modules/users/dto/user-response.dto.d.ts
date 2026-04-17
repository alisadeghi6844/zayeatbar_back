import { UserMarketSide, UserType } from '../../../common/enums';
export declare class UserResponseDto {
    id: string;
    phone: string;
    avatarPath?: string;
    avatar?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    userType: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    marketSide?: UserMarketSide | null;
    isVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    createdAt: Date;
    updatedAt: Date;
}
