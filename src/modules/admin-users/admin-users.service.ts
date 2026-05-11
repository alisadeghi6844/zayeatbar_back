import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserLoginLog } from '../auth/entities';
import { SystemRole, UserVerificationLevel } from '../../common/enums';
import { normalizeIranianMobile } from '../../common/utils/iranian-phone.util';
import {
  AdminUserFiltersDto,
  AdminCreateUserDto,
  AdminUpdateUserDto,
  ChangeRoleDto,
  PaginatedUsersResponseDto,
} from './dto';
import {
  applyAllowedQuerySort,
  type QuerySortAllowedColumn,
} from '../../common/utils/query-sort.util';

const ADMIN_USER_SORTABLE_COLUMNS: Record<string, QuerySortAllowedColumn> = {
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
  { expression: 'user.createdAt', order: 'DESC' as const },
  { expression: 'user.id', order: 'ASC' as const },
];

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserLoginLog)
    private readonly userLoginLogRepository: Repository<UserLoginLog>,
  ) {}

  async createUser(dto: AdminCreateUserDto): Promise<User> {
    const phone = normalizeIranianMobile(dto.phone);
    if (!phone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    const phoneTaken = await this.userRepository.exists({ where: { phone } });
    if (phoneTaken) {
      throw new ConflictException('User with this phone already exists');
    }

    if (dto.email?.trim()) {
      const emailTaken = await this.userRepository.exists({
        where: { email: dto.email.trim() },
      });
      if (emailTaken) {
        throw new ConflictException('User with this email already exists');
      }
    }

    const systemRole = dto.systemRole ?? SystemRole.USER;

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
      verificationLevel:
        dto.marketSide || dto.role
          ? UserVerificationLevel.LEVEL_2_PROFILE_COMPLETED
          : UserVerificationLevel.LEVEL_1_LOGGED_IN,
      isVerified: true,
      isActive: true,
      isBanned: false,
    });

    const saved = await this.userRepository.save(user);
    return this.findOne(saved.id);
  }

  async findAll(
    filters: AdminUserFiltersDto,
  ): Promise<PaginatedUsersResponseDto> {
    const {
      page = 1,
      limit = 20,
      search,
      nameOrCompany,
      phone,
      userType,
      roleType,
      isActive,
      isBanned,
    } = filters;

    const skip = (page - 1) * limit;

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.avatarFile', 'avatarFile')
      .withDeleted();

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)',
        { term },
      );
    }

    if (nameOrCompany?.trim()) {
      const raw = nameOrCompany.trim();
      const nameTerm = `%${raw}%`;
      qb.andWhere(
        '(' +
          'user.firstName ILIKE :nameTerm OR ' +
          'user.lastName ILIKE :nameTerm OR ' +
          `TRIM(CONCAT_WS(' ', user.firstName, user.lastName)) ILIKE :nameTerm OR ` +
          'user.companyName ILIKE :nameTerm' +
          ')',
        { nameTerm },
      );
    }

    if (phone?.trim()) {
      const rawPhone = phone.trim();
      const phoneLike = `%${rawPhone}%`;
      const normalizedPhone = normalizeIranianMobile(rawPhone);
      if (normalizedPhone) {
        qb.andWhere(
          '(user.phone ILIKE :phoneLike OR user.phone = :phoneExact)',
          { phoneLike, phoneExact: normalizedPhone },
        );
      } else {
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

    applyAllowedQuerySort(qb, {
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

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['avatarFile'],
      withDeleted: true,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.withAvatarPath(user);
  }

  async update(id: string, dto: AdminUpdateUserDto): Promise<User> {
    await this.findOne(id);
    await this.userRepository.update(id, dto);
    return this.findOne(id);
  }

  async softDelete(id: string, requesterId: string): Promise<void> {
    if (id === requesterId) {
      throw new ForbiddenException('You cannot delete your own account');
    }
    const user = await this.findOne(id);
    if (user.deletedAt) {
      throw new BadRequestException('User is already deleted');
    }
    await this.userRepository.softDelete(id);
  }

  async ban(id: string, requesterId: string): Promise<User> {
    if (id === requesterId) {
      throw new ForbiddenException('You cannot ban your own account');
    }
    await this.findOne(id);
    await this.userRepository.update(id, { isBanned: true });
    return this.findOne(id);
  }

  async unban(id: string): Promise<User> {
    await this.findOne(id);
    await this.userRepository.update(id, { isBanned: false });
    return this.findOne(id);
  }

  async activate(id: string): Promise<User> {
    await this.findOne(id);
    await this.userRepository.update(id, { isActive: true });
    return this.findOne(id);
  }

  async deactivate(id: string, requesterId: string): Promise<User> {
    if (id === requesterId) {
      throw new ForbiddenException('You cannot deactivate your own account');
    }
    await this.findOne(id);
    await this.userRepository.update(id, { isActive: false });
    return this.findOne(id);
  }

  async changeRole(
    id: string,
    dto: ChangeRoleDto,
    requesterId: string,
    requesterRole: SystemRole,
  ): Promise<User> {
    if (id === requesterId) {
      throw new ForbiddenException('You cannot change your own role');
    }

    const target = await this.findOne(id);

    if (
      target.systemRole === SystemRole.SUPER_ADMIN &&
      requesterRole !== SystemRole.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can modify another SUPER_ADMIN role',
      );
    }

    if (
      dto.roleType === SystemRole.SUPER_ADMIN &&
      requesterRole !== SystemRole.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can grant SUPER_ADMIN role',
      );
    }

    await this.userRepository.update(id, { systemRole: dto.roleType });
    return this.findOne(id);
  }

  async getLoginLogs(
    userId: string,
    query: { page?: number; limit?: number } = {},
  ): Promise<{
    data: UserLoginLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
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

  private withAvatarPath(user: User): User {
    return {
      ...user,
      avatarPath: user.avatarFile?.publicPath ?? undefined,
    } as User;
  }
}
