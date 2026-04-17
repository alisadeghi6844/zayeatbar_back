import { SystemRole, UserType } from '../../../common/enums';
export declare class AdminUserFiltersDto {
    page?: number;
    limit?: number;
    search?: string;
    userType?: UserType;
    roleType?: SystemRole;
    isActive?: boolean;
    isBanned?: boolean;
    sortBy?: 'createdAt' | 'lastLoginAt';
    sortOrder?: 'ASC' | 'DESC';
}
