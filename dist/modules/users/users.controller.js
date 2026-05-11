"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const common_2 = require("../../common");
const create_user_dto_1 = require("./dto/create-user.dto");
const update_me_dto_1 = require("./dto/update-me.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const user_response_dto_1 = require("./dto/user-response.dto");
const user_public_profile_response_dto_1 = require("./dto/user-public-profile-response.dto");
const users_service_1 = require("./users.service");
const auth_guard_1 = require("../../common/guards/auth.guard");
const platform_express_1 = require("@nestjs/platform-express");
let UsersController = class UsersController {
    constructor(usersService) {
        this.usersService = usersService;
    }
    async me(req) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        const user = await this.usersService.findMe(userId);
        const billing = await this.usersService.getMyBillingContext(userId);
        return {
            ...this.toUserResponse(user),
            billing,
        };
    }
    async updateMe(req, updateMeDto) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        const user = await this.usersService.updateMe(userId, updateMeDto);
        return this.toUserResponse(user);
    }
    async updateMyAvatar(req, avatar) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        if (!avatar?.buffer) {
            throw new common_1.BadRequestException('Avatar file is required');
        }
        const user = await this.usersService.updateMyAvatar(userId, avatar);
        return this.toUserResponse(user);
    }
    async removeMyAvatar(req) {
        const userId = req.user?.id;
        if (!userId) {
            throw new common_1.UnauthorizedException();
        }
        const user = await this.usersService.removeMyAvatar(userId);
        return this.toUserResponse(user);
    }
    async findAll(paginationDto, search, userType) {
        const result = await this.usersService.findAll(paginationDto, search, userType);
        return {
            data: result.data,
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.total,
                totalPages: result.totalPages,
                hasNext: result.hasNext,
                hasPrev: result.hasPrev,
            },
        };
    }
    async findBuyers(req, paginationDto, search) {
        const result = await this.usersService.findBuyers(paginationDto, search);
        const includePhone = !!req.user?.id;
        return {
            data: result.data.map((u) => this.toUserPublicResponse(u, includePhone)),
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.total,
                totalPages: result.totalPages,
                hasNext: result.hasNext,
                hasPrev: result.hasPrev,
            },
        };
    }
    async findSellers(req, paginationDto, search) {
        const result = await this.usersService.findSellers(paginationDto, search);
        const includePhone = !!req.user?.id;
        return {
            data: result.data.map((u) => this.toUserPublicResponse(u, includePhone)),
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.total,
                totalPages: result.totalPages,
                hasNext: result.hasNext,
                hasPrev: result.hasPrev,
            },
        };
    }
    async findOnePublicById(req, params) {
        const user = await this.usersService.findOnePublicProfile(params.id);
        return this.toUserPublicProfile(user, !!req.user?.id);
    }
    async findOne(params) {
        return this.usersService.findOne(params.id);
    }
    async create(createUserDto) {
        return this.usersService.create(createUserDto);
    }
    async update(params, updateUserDto) {
        return this.usersService.update(params.id, updateUserDto);
    }
    async remove(params) {
        await this.usersService.remove(params.id);
    }
    async getProfile(params) {
        return this.usersService.findOne(params.id);
    }
    async activate(params) {
        await this.usersService.update(params.id, { isVerified: true });
        return { message: 'User activated successfully' };
    }
    async deactivate(params) {
        await this.usersService.update(params.id, { isVerified: false });
        return { message: 'User deactivated successfully' };
    }
    toUserResponse(user) {
        return {
            id: user.id,
            phone: user.phone,
            avatarPath: user.avatarPath,
            avatar: user.avatarPath,
            nationalCode: user.nationalCode,
            firstName: user.firstName,
            lastName: user.lastName,
            province: user.province,
            city: user.city,
            description: user.description ?? null,
            userType: user.userType,
            companyName: user.companyName,
            companyNationalId: user.companyNationalId,
            role: user.role,
            marketSide: user.marketSide,
            businessCategoryIds: user.businessCategoryIds,
            isVerified: user.isVerified,
            isActive: user.isActive,
            isBanned: user.isBanned,
            verificationLevel: user.verificationLevel,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
    toUserPublicResponse(user, includePhone) {
        return {
            id: user.id,
            phone: includePhone ? user.phone : undefined,
            avatarPath: user.avatarPath,
            avatar: user.avatarPath,
            firstName: user.firstName,
            lastName: user.lastName,
            province: user.province,
            city: user.city,
            provinceName: user.provinceName,
            cityName: user.cityName,
            description: user.description ?? null,
            userType: user.userType,
            companyName: user.companyName,
            marketSide: user.marketSide,
            businessCategoryIds: user.businessCategoryIds,
            isVerified: user.isVerified,
            createdAt: user.createdAt,
        };
    }
    toUserPublicProfile(user, includePhone) {
        const base = this.toUserPublicResponse(user, includePhone);
        return {
            ...base,
            companyNationalId: user.companyNationalId,
            role: user.role,
            verificationLevel: user.verificationLevel,
            updatedAt: user.updatedAt,
            lastLoginAt: user.lastLoginAt ?? null,
        };
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "me", null);
__decorate([
    (0, common_1.Patch)('me'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_2.ApiEndpoint)('Update my profile', 'Update basic profile information for the authenticated user'),
    (0, common_2.ApiSuccessResponse)('Profile updated successfully', user_response_dto_1.UserResponseDto),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_me_dto_1.UpdateMeDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateMe", null);
__decorate([
    (0, common_1.Patch)('me/avatar'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('avatar', {
        limits: { fileSize: 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                avatar: { type: 'string', format: 'binary' },
            },
            required: ['avatar'],
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateMyAvatar", null);
__decorate([
    (0, common_1.Delete)('me/avatar'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_2.ApiEndpoint)('Remove my avatar', 'Remove the avatar for the authenticated user'),
    (0, common_2.ApiSuccessResponse)('Avatar removed successfully', user_response_dto_1.UserResponseDto),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "removeMyAvatar", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_2.ApiEndpoint)('Get all users', 'Retrieve a paginated list of all users in the system'),
    (0, common_2.ApiPaginationQuery)(),
    (0, swagger_1.ApiQuery)({
        name: 'search',
        required: false,
        description: 'Search users by phone or name',
        example: 'احمد',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'userType',
        required: false,
        enum: ['INDIVIDUAL', 'COMPANY'],
        description: 'Filter users by type',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Users retrieved successfully',
        schema: {
            allOf: [
                {
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'object',
                            properties: {
                                data: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/UserResponseDto' },
                                },
                                meta: {
                                    type: 'object',
                                    properties: {
                                        page: { type: 'number', example: 1 },
                                        limit: { type: 'number', example: 10 },
                                        total: { type: 'number', example: 100 },
                                        totalPages: { type: 'number', example: 10 },
                                        hasNext: { type: 'boolean', example: true },
                                        hasPrev: { type: 'boolean', example: false },
                                    },
                                },
                            },
                        },
                        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
                    },
                },
            ],
        },
    }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('userType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.PaginationDto, String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('buyers'),
    (0, common_1.UseGuards)(auth_guard_1.OptionalAuthGuard),
    (0, common_2.ApiEndpoint)('Get buyer users', 'Retrieve a paginated list of users who are buyers or both'),
    (0, common_2.ApiPaginationQuery)(),
    (0, swagger_1.ApiQuery)({
        name: 'search',
        required: false,
        description: 'Search buyers by name or company',
        example: 'احمد',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Buyers retrieved successfully',
        schema: {
            allOf: [
                {
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'object',
                            properties: {
                                data: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/UserPublicResponseDto' },
                                },
                                meta: {
                                    type: 'object',
                                    properties: {
                                        page: { type: 'number', example: 1 },
                                        limit: { type: 'number', example: 10 },
                                        total: { type: 'number', example: 100 },
                                        totalPages: { type: 'number', example: 10 },
                                        hasNext: { type: 'boolean', example: true },
                                        hasPrev: { type: 'boolean', example: false },
                                    },
                                },
                            },
                        },
                        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
                    },
                },
            ],
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, common_2.PaginationDto, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findBuyers", null);
__decorate([
    (0, common_1.Get)('sellers'),
    (0, common_1.UseGuards)(auth_guard_1.OptionalAuthGuard),
    (0, common_2.ApiEndpoint)('Get seller users', 'Retrieve a paginated list of users who are sellers or both'),
    (0, common_2.ApiPaginationQuery)(),
    (0, swagger_1.ApiQuery)({
        name: 'search',
        required: false,
        description: 'Search sellers by name or company',
        example: 'احمد',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sellers retrieved successfully',
        schema: {
            allOf: [
                {
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'object',
                            properties: {
                                data: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/UserPublicResponseDto' },
                                },
                                meta: {
                                    type: 'object',
                                    properties: {
                                        page: { type: 'number', example: 1 },
                                        limit: { type: 'number', example: 10 },
                                        total: { type: 'number', example: 100 },
                                        totalPages: { type: 'number', example: 10 },
                                        hasNext: { type: 'boolean', example: true },
                                        hasPrev: { type: 'boolean', example: false },
                                    },
                                },
                            },
                        },
                        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
                    },
                },
            ],
        },
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, common_2.PaginationDto, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findSellers", null);
__decorate([
    (0, common_1.Get)(':id/public'),
    (0, common_1.UseGuards)(auth_guard_1.OptionalAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_2.ApiEndpoint)('Get user public profile by id', 'Full public profile: membership dates, verification level, activity categories, company fields when applicable. Excludes national code and email. Includes `phone` only with a valid Bearer session.'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User public profile retrieved successfully', user_public_profile_response_dto_1.UserPublicProfileResponseDto),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOnePublicById", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_2.ApiEndpoint)('Get user by ID', 'Retrieve detailed information about a specific user'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User retrieved successfully', user_response_dto_1.UserResponseDto),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_2.ApiEndpoint)('Create user', 'Create a new user account in the system'),
    (0, common_2.ApiCreatedResponse)('User created successfully', user_response_dto_1.UserResponseDto),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_2.ApiAuth)(),
    (0, common_2.ApiEndpoint)('Update user', 'Update an existing user information'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User updated successfully', user_response_dto_1.UserResponseDto),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto,
        update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, common_2.ApiAuth)(),
    (0, common_2.ApiEndpoint)('Delete user', 'Remove a user from the system'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, swagger_1.ApiResponse)({
        status: 204,
        description: 'User deleted successfully',
    }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/profile'),
    (0, common_2.ApiAuth)(),
    (0, common_2.ApiEndpoint)('Get user profile', 'Get detailed profile information for a user'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User profile retrieved successfully'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.ApiAuth)(),
    (0, common_2.ApiEndpoint)('Activate user', 'Activate a deactivated user account'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User activated successfully'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "activate", null);
__decorate([
    (0, common_1.Post)(':id/deactivate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.ApiAuth)(),
    (0, common_2.ApiEndpoint)('Deactivate user', 'Deactivate an active user account'),
    (0, common_2.ApiIdParam)('id', 'User identifier'),
    (0, common_2.ApiSuccessResponse)('User deactivated successfully'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [common_2.IdParamDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deactivate", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('users'),
    (0, common_1.Controller)('users'),
    (0, common_2.ApiErrorResponses)(),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map