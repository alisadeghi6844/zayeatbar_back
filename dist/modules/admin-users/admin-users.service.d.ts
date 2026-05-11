import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserLoginLog } from '../auth/entities';
import { SystemRole } from '../../common/enums';
import { AdminUserFiltersDto, AdminCreateUserDto, AdminUpdateUserDto, ChangeRoleDto, PaginatedUsersResponseDto } from './dto';
export declare class AdminUsersService {
    private readonly userRepository;
    private readonly userLoginLogRepository;
    constructor(userRepository: Repository<User>, userLoginLogRepository: Repository<UserLoginLog>);
    createUser(dto: AdminCreateUserDto): Promise<User>;
    findAll(filters: AdminUserFiltersDto): Promise<PaginatedUsersResponseDto>;
    findOne(id: string): Promise<User>;
    update(id: string, dto: AdminUpdateUserDto): Promise<User>;
    softDelete(id: string, requesterId: string): Promise<void>;
    ban(id: string, requesterId: string): Promise<User>;
    unban(id: string): Promise<User>;
    activate(id: string): Promise<User>;
    deactivate(id: string, requesterId: string): Promise<User>;
    changeRole(id: string, dto: ChangeRoleDto, requesterId: string, requesterRole: SystemRole): Promise<User>;
    getLoginLogs(userId: string, query?: {
        page?: number;
        limit?: number;
    }): Promise<{
        data: UserLoginLog[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    private withAvatarPath;
}
