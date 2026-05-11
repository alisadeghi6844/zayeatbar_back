import { PaginationDto, IdParamDto } from '../../common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserPublicResponseDto } from './dto/user-public-response.dto';
import { UserPublicProfileResponseDto } from './dto/user-public-profile-response.dto';
import { UsersService } from './users.service';
import type { Request } from 'express';
import { User } from './entities/user.entity';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    me(req: Request): Promise<UserResponseDto>;
    updateMe(req: Request, updateMeDto: UpdateMeDto): Promise<UserResponseDto>;
    updateMyAvatar(req: Request, avatar?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<UserResponseDto>;
    removeMyAvatar(req: Request): Promise<UserResponseDto>;
    findAll(paginationDto: PaginationDto, search?: string, userType?: string): Promise<{
        data: User[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findBuyers(req: Request, paginationDto: PaginationDto, search?: string): Promise<{
        data: UserPublicResponseDto[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findSellers(req: Request, paginationDto: PaginationDto, search?: string): Promise<{
        data: UserPublicResponseDto[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOnePublicById(req: Request, params: IdParamDto): Promise<UserPublicProfileResponseDto>;
    findOne(params: IdParamDto): Promise<User>;
    create(createUserDto: CreateUserDto): Promise<User>;
    update(params: IdParamDto, updateUserDto: UpdateUserDto): Promise<User>;
    remove(params: IdParamDto): Promise<void>;
    getProfile(params: IdParamDto): Promise<User>;
    activate(params: IdParamDto): Promise<{
        message: string;
    }>;
    deactivate(params: IdParamDto): Promise<{
        message: string;
    }>;
    private toUserResponse;
    private toUserPublicResponse;
    private toUserPublicProfile;
}
