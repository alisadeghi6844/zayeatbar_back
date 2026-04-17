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
exports.AdminUsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const enums_1 = require("../../common/enums");
let AdminUsersService = class AdminUsersService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async findAll(filters) {
        const { page = 1, limit = 20, search, userType, roleType, isActive, isBanned, sortBy = 'createdAt', sortOrder = 'DESC', } = filters;
        const skip = (page - 1) * limit;
        const qb = this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.avatarFile', 'avatarFile')
            .withDeleted();
        if (search?.trim()) {
            const term = `%${search.trim()}%`;
            qb.andWhere('(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)', { term });
        }
        if (userType) {
            qb.andWhere('user.userType = :userType', { userType });
        }
        if (roleType) {
            qb.andWhere('user.systemRole = :roleType', { roleType });
        }
        if (isActive !== undefined) {
            qb.andWhere('user.isActive = :isActive', { isActive });
        }
        if (isBanned !== undefined) {
            qb.andWhere('user.isBanned = :isBanned', { isBanned });
        }
        const allowedSortFields = {
            createdAt: 'user.createdAt',
            lastLoginAt: 'user.lastLoginAt',
        };
        qb.orderBy(allowedSortFields[sortBy] ?? 'user.createdAt', sortOrder)
            .skip(skip)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const data = rows.map((row) => this.withAvatarPath(row));
        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async findOne(id) {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: ['avatarFile'],
            withDeleted: true,
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.withAvatarPath(user);
    }
    async update(id, dto) {
        await this.findOne(id);
        await this.userRepository.update(id, dto);
        return this.findOne(id);
    }
    async softDelete(id, requesterId) {
        if (id === requesterId) {
            throw new common_1.ForbiddenException('You cannot delete your own account');
        }
        const user = await this.findOne(id);
        if (user.deletedAt) {
            throw new common_1.BadRequestException('User is already deleted');
        }
        await this.userRepository.softDelete(id);
    }
    async ban(id, requesterId) {
        if (id === requesterId) {
            throw new common_1.ForbiddenException('You cannot ban your own account');
        }
        await this.findOne(id);
        await this.userRepository.update(id, { isBanned: true });
        return this.findOne(id);
    }
    async unban(id) {
        await this.findOne(id);
        await this.userRepository.update(id, { isBanned: false });
        return this.findOne(id);
    }
    async activate(id) {
        await this.findOne(id);
        await this.userRepository.update(id, { isActive: true });
        return this.findOne(id);
    }
    async deactivate(id, requesterId) {
        if (id === requesterId) {
            throw new common_1.ForbiddenException('You cannot deactivate your own account');
        }
        await this.findOne(id);
        await this.userRepository.update(id, { isActive: false });
        return this.findOne(id);
    }
    async changeRole(id, dto, requesterId, requesterRole) {
        if (id === requesterId) {
            throw new common_1.ForbiddenException('You cannot change your own role');
        }
        const target = await this.findOne(id);
        if (target.systemRole === enums_1.SystemRole.SUPER_ADMIN &&
            requesterRole !== enums_1.SystemRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('Only SUPER_ADMIN can modify another SUPER_ADMIN role');
        }
        if (dto.roleType === enums_1.SystemRole.SUPER_ADMIN &&
            requesterRole !== enums_1.SystemRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('Only SUPER_ADMIN can grant SUPER_ADMIN role');
        }
        await this.userRepository.update(id, { systemRole: dto.roleType });
        return this.findOne(id);
    }
    withAvatarPath(user) {
        return {
            ...user,
            avatarPath: user.avatarFile?.publicPath ?? undefined,
        };
    }
};
exports.AdminUsersService = AdminUsersService;
exports.AdminUsersService = AdminUsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AdminUsersService);
//# sourceMappingURL=admin-users.service.js.map