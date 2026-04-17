import type { Request } from 'express';
import { AdminUsersService } from './admin-users.service';
import { AdminUserFiltersDto, AdminUpdateUserDto, ChangeRoleDto, AdminUserResponseDto, PaginatedUsersResponseDto } from './dto';
import { FilesService } from '../files/files.service';
export declare class AdminUsersController {
    private readonly adminUsersService;
    private readonly filesService;
    constructor(adminUsersService: AdminUsersService, filesService: FilesService);
    findAll(filters: AdminUserFiltersDto): Promise<PaginatedUsersResponseDto>;
    findOne(id: string): Promise<AdminUserResponseDto>;
    update(id: string, dto: AdminUpdateUserDto, avatar?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<AdminUserResponseDto>;
    remove(id: string, req: Request): Promise<void>;
    ban(id: string, req: Request): Promise<AdminUserResponseDto>;
    unban(id: string): Promise<AdminUserResponseDto>;
    activate(id: string): Promise<AdminUserResponseDto>;
    deactivate(id: string, req: Request): Promise<AdminUserResponseDto>;
    changeRole(id: string, dto: ChangeRoleDto, req: Request): Promise<AdminUserResponseDto>;
    private extractRequesterId;
}
