import { SystemRole, UserType, UserVerificationLevel } from '../../../common/enums';
export declare class AdminUserResponseDto {
    id: string;
    phone: string;
    avatarFileId?: string | null;
    avatarPath?: string | null;
    email?: string;
    firstName?: string;
    lastName?: string;
    userType: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    isVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    verificationLevel: UserVerificationLevel;
    systemRole: SystemRole;
    province?: string;
    city?: string;
    description?: string | null;
    lastLoginAt?: Date;
    lastLoginIp?: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
export declare class PaginatedUsersResponseDto {
    data: AdminUserResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
