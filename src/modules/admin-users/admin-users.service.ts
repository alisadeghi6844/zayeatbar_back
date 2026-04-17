import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { SystemRole } from '../../common/enums';
import {
  AdminUserFiltersDto,
  AdminUpdateUserDto,
  ChangeRoleDto,
  PaginatedUsersResponseDto,
} from './dto';

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(filters: AdminUserFiltersDto): Promise<PaginatedUsersResponseDto> {
    const {
      page = 1,
      limit = 20,
      search,
      userType,
      roleType,
      isActive,
      isBanned,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filters;

    const skip = (page - 1) * limit;

    const qb = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.avatarFile', 'avatarFile')
      .withDeleted();

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)',
        { term },
      );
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

    const allowedSortFields: Record<string, string> = {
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
      throw new ForbiddenException('Only SUPER_ADMIN can modify another SUPER_ADMIN role');
    }

    if (
      dto.roleType === SystemRole.SUPER_ADMIN &&
      requesterRole !== SystemRole.SUPER_ADMIN
    ) {
      throw new ForbiddenException('Only SUPER_ADMIN can grant SUPER_ADMIN role');
    }

    await this.userRepository.update(id, { systemRole: dto.roleType });
    return this.findOne(id);
  }

  private withAvatarPath(user: User): User {
    return {
      ...user,
      avatarPath: user.avatarFile?.publicPath ?? undefined,
    } as User;
  }
}
