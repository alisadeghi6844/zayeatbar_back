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
exports.AdminUsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_users_service_1 = require("./admin-users.service");
const dto_1 = require("./dto");
const auth_guard_1 = require("../../common/guards/auth.guard");
const admin_guard_1 = require("../../common/guards/admin.guard");
const super_admin_guard_1 = require("../../common/guards/super-admin.guard");
const enums_1 = require("../../common/enums");
const platform_express_1 = require("@nestjs/platform-express");
const files_service_1 = require("../files/files.service");
const dto_2 = require("../auth/dto");
let AdminUsersController = class AdminUsersController {
    constructor(adminUsersService, filesService) {
        this.adminUsersService = adminUsersService;
        this.filesService = filesService;
    }
    findAll(filters) {
        return this.adminUsersService.findAll(filters);
    }
    create(dto) {
        return this.adminUsersService.createUser(dto);
    }
    findOne(id) {
        return this.adminUsersService.findOne(id);
    }
    getLoginLogs(id, query) {
        return this.adminUsersService.getLoginLogs(id, query);
    }
    async update(id, dto, avatar) {
        if (avatar?.buffer) {
            const stored = await this.filesService.saveUpload(avatar, 'avatars');
            dto.avatarFileId = stored.id;
        }
        return this.adminUsersService.update(id, dto);
    }
    async remove(id, req) {
        const requesterId = this.extractRequesterId(req);
        return this.adminUsersService.softDelete(id, requesterId);
    }
    ban(id, req) {
        const requesterId = this.extractRequesterId(req);
        return this.adminUsersService.ban(id, requesterId);
    }
    unban(id) {
        return this.adminUsersService.unban(id);
    }
    activate(id) {
        return this.adminUsersService.activate(id);
    }
    deactivate(id, req) {
        const requesterId = this.extractRequesterId(req);
        return this.adminUsersService.deactivate(id, requesterId);
    }
    changeRole(id, dto, req) {
        const requesterId = this.extractRequesterId(req);
        const requesterRole = req.user?.systemRole ?? enums_1.SystemRole.USER;
        return this.adminUsersService.changeRole(id, dto, requesterId, requesterRole);
    }
    extractRequesterId(req) {
        const id = req.user?.id;
        if (!id)
            throw new common_1.UnauthorizedException();
        return id;
    }
};
exports.AdminUsersController = AdminUsersController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: '[Admin/Super Admin] List all users (filters, search, pagination)',
    }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.PaginatedUsersResponseDto }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.AdminUserFiltersDto]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({
        summary: '[Super Admin] Create a new user (passwordless profile)',
    }),
    (0, swagger_1.ApiCreatedResponse)({ type: dto_1.AdminUserResponseDto }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Invalid phone or validation error' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.AdminCreateUserDto]),
    __metadata("design:returntype", void 0)
], AdminUsersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Get full user details' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/login-logs'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Get user login history' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_2.LoginLogsResponseDto }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_2.LoginLogsQueryDto]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "getLoginLogs", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('avatar', {
        limits: { fileSize: 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                userType: { type: 'string', enum: ['INDIVIDUAL', 'COMPANY'] },
                companyName: { type: 'string' },
                companyNationalId: { type: 'string' },
                role: { type: 'string' },
                province: { type: 'string' },
                city: { type: 'string' },
                isActive: { type: 'boolean' },
                avatarFileId: { type: 'string', format: 'uuid' },
                avatar: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiOperation)({
        summary: '[Super Admin] Update user profile fields (multipart optional avatar)',
    }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.AdminUpdateUserDto, Object]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Soft-delete user' }),
    (0, swagger_1.ApiNoContentResponse)(),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Cannot delete your own account' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/ban'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Ban user (isBanned=true)' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Cannot ban your own account' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "ban", null);
__decorate([
    (0, common_1.Patch)(':id/unban'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Unban user' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "unban", null);
__decorate([
    (0, common_1.Patch)(':id/activate'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({ summary: '[Super Admin] Activate account (isActive=true)' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "activate", null);
__decorate([
    (0, common_1.Patch)(':id/deactivate'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({
        summary: '[Super Admin] Deactivate account (isActive=false)',
    }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Cannot deactivate your own account' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Patch)(':id/role'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    (0, swagger_1.ApiOperation)({
        summary: '[Super Admin] Change system role (assign SUPER_ADMIN only here)',
    }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AdminUserResponseDto }),
    (0, swagger_1.ApiBadRequestResponse)(),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Insufficient permissions to assign this role',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.ChangeRoleDto, Object]),
    __metadata("design:returntype", Promise)
], AdminUsersController.prototype, "changeRole", null);
exports.AdminUsersController = AdminUsersController = __decorate([
    (0, swagger_1.ApiTags)('Admin — Users'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, admin_guard_1.AdminGuard),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Admin or super admin access required' }),
    (0, common_1.Controller)('admin/users'),
    __metadata("design:paramtypes", [admin_users_service_1.AdminUsersService,
        files_service_1.FilesService])
], AdminUsersController);
//# sourceMappingURL=admin-users.controller.js.map