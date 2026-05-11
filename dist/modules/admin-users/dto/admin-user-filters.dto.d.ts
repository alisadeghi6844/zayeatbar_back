import { SystemRole, UserType } from '../../../common/enums';
import { SortQueryDto } from '../../../common/dto/sort-query.dto';
export declare class AdminUserFiltersDto extends SortQueryDto {
    page?: number;
    limit?: number;
    search?: string;
    nameOrCompany?: string;
    phone?: string;
    userType?: UserType;
    roleType?: SystemRole;
    isActive?: boolean;
    isBanned?: boolean;
}
