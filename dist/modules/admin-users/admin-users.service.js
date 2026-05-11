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
const entities_1 = require("../auth/entities");
const enums_1 = require("../../common/enums");
const iranian_phone_util_1 = require("../../common/utils/iranian-phone.util");
const query_sort_util_1 = require("../../common/utils/query-sort.util");
const ADMIN_USER_SORTABLE_COLUMNS = {
    createdAt: {
        expression: 'user.createdAt',
        tiebreakers: [{ expression: 'user.id', order: 'ASC' }],
    },
    lastLoginAt: {
        expression: 'user.lastLoginAt',
        nulls: 'NULLS LAST',
        tiebreakers: [
            { expression: 'user.createdAt', order: 'DESC' },
            { expression: 'user.id', order: 'ASC' },
        ],
    },
};
const ADMIN_USER_DEFAULT_SORT = [
    { expression: 'user.createdAt', order: 'DESC' },
    { expression: 'user.id', order: 'ASC' },
];
let AdminUsersService = class AdminUsersService {
    constructor(userRepository, userLoginLogRepository) {
        this.userRepository = userRepository;
        this.userLoginLogRepository = userLoginLogRepository;
    }
    async createUser(dto) {
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(dto.phone);
        if (!phone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        const phoneTaken = await this.userRepository.exists({ where: { phone } });
        if (phoneTaken) {
            throw new common_1.ConflictException('User with this phone already exists');
        }
        if (dto.email?.trim()) {
            const emailTaken = await this.userRepository.exists({
                where: { email: dto.email.trim() },
            });
            if (emailTaken) {
                throw new common_1.ConflictException('User with this email already exists');
            }
        }
        const systemRole = dto.systemRole ?? enums_1.SystemRole.USER;
        const user = this.userRepository.create({
            phone,
            firstName: dto.firstName,
            lastName: dto.lastName,
            email: dto.email?.trim() || undefined,
            userType: dto.userType,
            companyName: dto.companyName,
            companyNationalId: dto.companyNationalId,
            role: dto.role,
            province: dto.province,
            city: dto.city,
            marketSide: dto.marketSide,
            systemRole,
            verificationLevel: dto.marketSide || dto.role
                ? enums_1.UserVerificationLevel.LEVEL_2_PROFILE_COMPLETED
                : enums_1.UserVerificationLevel.LEVEL_1_LOGGED_IN,
            isVerified: true,
            isActive: true,
            isBanned: false,
        });
        const saved = await this.userRepository.save(user);
        return this.findOne(saved.id);
    }
    async findAll(filters) {
        const { page = 1, limit = 20, search, nameOrCompany, phone, userType, roleType, isActive, isBanned, } = filters;
        const skip = (page - 1) * limit;
        const qb = this.userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.avatarFile', 'avatarFile')
            .withDeleted();
        if (search?.trim()) {
            const term = `%${search.trim()}%`;
            qb.andWhere('(user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)', { term });
        }
        if (nameOrCompany?.trim()) {
            const raw = nameOrCompany.trim();
            const nameTerm = `%${raw}%`;
            qb.andWhere('(' +
                'user.firstName ILIKE :nameTerm OR ' +
                'user.lastName ILIKE :nameTerm OR ' +
                `TRIM(CONCAT_WS(' ', user.firstName, user.lastName)) ILIKE :nameTerm OR ` +
                'user.companyName ILIKE :nameTerm' +
                ')', { nameTerm });
        }
        if (phone?.trim()) {
            const rawPhone = phone.trim();
            const phoneLike = `%${rawPhone}%`;
            const normalizedPhone = (0, iranian_phone_util_1.normalizeIranianMobile)(rawPhone);
            if (normalizedPhone) {
                qb.andWhere('(user.phone ILIKE :phoneLike OR user.phone = :phoneExact)', { phoneLike, phoneExact: normalizedPhone });
            }
            else {
                qb.andWhere('user.phone ILIKE :phoneLike', { phoneLike });
            }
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
        (0, query_sort_util_1.applyAllowedQuerySort)(qb, {
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
            allowedColumns: ADMIN_USER_SORTABLE_COLUMNS,
            defaultSort: ADMIN_USER_DEFAULT_SORT,
        });
        qb.skip(skip).take(limit);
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
    async getLoginLogs(userId, query = {}) {
        await this.findOne(userId);
        const page = Math.max(1, Number(query.page ?? 1));
        const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
        const skip = (page - 1) * limit;
        const [data, total] = await this.userLoginLogRepository.findAndCount({
            where: { userId },
            order: { loggedInAt: 'DESC' },
            skip,
            take: limit,
        });
        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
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
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.UserLoginLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AdminUsersService);
//# sourceMappingURL=admin-users.service.js.map