import { PaginationDto, IdParamDto } from '../../common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';
import type { Request } from 'express';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    me(req: Request): Promise<UserResponseDto>;
    updateMyAvatar(req: Request, avatar?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<UserResponseDto>;
    findAll(paginationDto: PaginationDto, search?: string, userType?: string): Promise<{
        data: import("./entities").User[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(params: IdParamDto): Promise<import("./entities").User>;
    create(createUserDto: CreateUserDto): Promise<import("./entities").User>;
    update(params: IdParamDto, updateUserDto: UpdateUserDto): Promise<import("./entities").User>;
    remove(params: IdParamDto): Promise<void>;
    getProfile(params: IdParamDto): Promise<import("./entities").User>;
    activate(params: IdParamDto): Promise<{
        message: string;
    }>;
    deactivate(params: IdParamDto): Promise<{
        message: string;
    }>;
    private toUserResponse;
}
