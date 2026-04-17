import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { SystemRole } from '../../common/enums';
import { AdminUserFiltersDto, AdminUpdateUserDto, ChangeRoleDto, PaginatedUsersResponseDto } from './dto';
export declare class AdminUsersService {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    findAll(filters: AdminUserFiltersDto): Promise<PaginatedUsersResponseDto>;
    findOne(id: string): Promise<User>;
    update(id: string, dto: AdminUpdateUserDto): Promise<User>;
    softDelete(id: string, requesterId: string): Promise<void>;
    ban(id: string, requesterId: string): Promise<User>;
    unban(id: string): Promise<User>;
    activate(id: string): Promise<User>;
    deactivate(id: string, requesterId: string): Promise<User>;
    changeRole(id: string, dto: ChangeRoleDto, requesterId: string, requesterRole: SystemRole): Promise<User>;
    private withAvatarPath;
}
