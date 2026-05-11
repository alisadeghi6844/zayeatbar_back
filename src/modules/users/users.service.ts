import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThan, QueryDeepPartialEntity, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import {
  FeatureValueType,
  UserMarketSide,
  UserType,
  UserVerificationLevel,
} from '../../common/enums';
import { User } from './entities/user.entity';
import { StoredFile } from '../files/entities';
import { Category } from '../category/entities/category.entity';
import { FeaturePlan } from '../billing/feature/entities/feature-plan.entity';
import { UserFeature } from '../billing/feature/entities/user-feature.entity';
import { SubscriptionPlan } from '../billing/subscription/entities/subscription-plan.entity';
import { UserSubscription } from '../billing/subscription/entities/user-subscription.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { IPaginationResult } from '../../common/interfaces/pagination-result.interface';
import { CategoryService } from '../category/category.service';
import { BusinessCategoryDto } from './dto/business-category.dto';
import { LocationService } from '../location/location.service';

/** User row for buyers/sellers public listing; includes resolved Persian location labels. */
export type UserPublicListingRow = User & {
  provinceName?: string;
  cityName?: string;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(StoredFile)
    private readonly storedFileRepository: Repository<StoredFile>,
    @InjectRepository(SubscriptionPlan)
    private readonly subscriptionPlanRepository: Repository<SubscriptionPlan>,
    @InjectRepository(FeaturePlan)
    private readonly featurePlanRepository: Repository<FeaturePlan>,
    @InjectRepository(UserSubscription)
    private readonly userSubscriptionRepository: Repository<UserSubscription>,
    @InjectRepository(UserFeature)
    private readonly userFeatureRepository: Repository<UserFeature>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly categoryService: CategoryService,
    private readonly locationService: LocationService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.userRepository.findOne({
      where: { phone: createUserDto.phone },
    });
    if (existing) {
      throw new ConflictException('User with this phone already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const { password, ...rest } = createUserDto;
    void password;
    const user = this.userRepository.create({
      ...rest,
      password: hashedPassword,
    });
    return this.userRepository.save(user);
  }

  async findAll(
    paginationDto: PaginationDto,
    search?: string,
    userType?: string,
  ): Promise<IPaginationResult<User>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.userRepository.createQueryBuilder('user');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term)',
        { term },
      );
    }

    if (userType?.trim()) {
      qb.andWhere('user.userType = :userType', { userType: userType.trim() });
    }

    qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async findBuyers(
    paginationDto: PaginationDto,
    search?: string,
  ): Promise<IPaginationResult<UserPublicListingRow>> {
    return this.findUsersByMarketSide(
      [UserMarketSide.BUYER, UserMarketSide.BOTH],
      paginationDto,
      search,
    );
  }

  async findSellers(
    paginationDto: PaginationDto,
    search?: string,
  ): Promise<IPaginationResult<UserPublicListingRow>> {
    return this.findUsersByMarketSide(
      [UserMarketSide.SELLER, UserMarketSide.BOTH],
      paginationDto,
      search,
    );
  }

  private async findUsersByMarketSide(
    sides: UserMarketSide[],
    paginationDto: PaginationDto,
    search?: string,
  ): Promise<IPaginationResult<UserPublicListingRow>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.userRepository.createQueryBuilder('user');
    qb.leftJoinAndSelect('user.avatarFile', 'avatarFile');

    // Users without a marketSide are neither buyers nor sellers.
    qb.andWhere('user.marketSide IS NOT NULL');
    qb.andWhere('user.marketSide IN (:...sides)', { sides });
    qb.andWhere('user.isActive = :isActive', { isActive: true });
    qb.andWhere('user.isBanned = :isBanned', { isBanned: false });

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(user.firstName ILIKE :term OR user.lastName ILIKE :term OR user.companyName ILIKE :term)',
        { term },
      );
    }

    qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      data: data.map((u) => {
        const withPath = this.withAvatarPath(u);
        return Object.assign(withPath, {
          provinceName: this.resolveGeographyLabel(withPath.province, (id) =>
            this.locationService.getProvinceName(id),
          ),
          cityName: this.resolveGeographyLabel(withPath.city, (id) =>
            this.locationService.getCityName(id),
          ),
        }) as UserPublicListingRow;
      }),
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /** Avatar, categories and location labels; excludes banned/inactive accounts from public callers. */
  async findOnePublicProfile(id: string): Promise<UserPublicListingRow> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true, isBanned: false },
      relations: ['avatarFile'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.businessCategoryIds && user.businessCategoryIds.length > 0) {
      const categories = await this.categoryRepository.findBy({
        id: In(user.businessCategoryIds as string[]),
      });
      user.businessCategoryIds = categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
      })) as any;
    }

    const withPath = this.withAvatarPath(user);
    return Object.assign(withPath, {
      provinceName: this.resolveGeographyLabel(withPath.province, (pid) =>
        this.locationService.getProvinceName(pid),
      ),
      cityName: this.resolveGeographyLabel(withPath.city, (cid) =>
        this.locationService.getCityName(cid),
      ),
    }) as UserPublicListingRow;
  }

  async findByPhone(phone: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }



  async findMe(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['avatarFile'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.businessCategoryIds && user.businessCategoryIds.length > 0) {
      const categories = await this.categoryRepository.findBy({
        id: In(user.businessCategoryIds),
      });
      user.businessCategoryIds = categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
      })) as any; // Cast to any to satisfy TypeScript, actual type is BusinessCategoryDto[]
    }

    return this.withAvatarPath(user);
  }

  async updateMyAvatar(
    userId: string,
    file: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const uploadsRoot = join(process.cwd(), 'uploads', 'avatars');
    await mkdir(uploadsRoot, { recursive: true });
    const fileName = `${Date.now()}-${randomUUID()}${extname(file.originalname)}`;
    const diskPath = join(uploadsRoot, fileName);
    await writeFile(diskPath, file.buffer);

    const savedFile = await this.storedFileRepository.save(
      this.storedFileRepository.create({
        originalName: file.originalname,
        fileName,
        mimeType: file.mimetype,
        size: file.size,
        diskPath,
        publicPath: `/uploads/avatars/${fileName}`,
        bucket: 'avatars',
      }),
    );

    await this.userRepository.update(userId, { avatarFileId: savedFile.id });
    return this.findMe(userId);
  }

  async removeMyAvatar(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.avatarFileId) {
      await this.storedFileRepository.delete(user.avatarFileId);
      await this.userRepository.update(userId, { avatarFileId: null });
    }

    return this.findMe(userId);
  }

  async updateMe(userId: string, updateMeDto: UpdateMeDto): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateMeDto.nationalCode) {
      const existingWithNationalCode = await this.userRepository.findOne({
        where: { nationalCode: updateMeDto.nationalCode },
      });
      if (existingWithNationalCode && existingWithNationalCode.id !== userId) {
        throw new ConflictException('User with this national code already exists');
      }
    }

    const nextMarketSide = updateMeDto.marketSide ?? user.marketSide;
    if (
      (nextMarketSide === UserMarketSide.SELLER || nextMarketSide === UserMarketSide.BOTH) &&
      (!updateMeDto.businessCategoryIds || updateMeDto.businessCategoryIds.length === 0)
    ) {
      const currentHasCategories =
        user.businessCategoryIds && user.businessCategoryIds.length > 0;
      if (!currentHasCategories) {
        throw new BadRequestException(
          'Business categories are required when marketSide is SELLER or BOTH',
        );
      }
    }

    if (updateMeDto.businessCategoryIds && updateMeDto.businessCategoryIds.length > 0) {
      const areValid = await this.categoryService.areValidParentCategories(
        updateMeDto.businessCategoryIds,
      );
      if (!areValid) {
        throw new BadRequestException(
          'businessCategoryIds must contain only parent (top-level) category IDs',
        );
      }
    }

    const payload: QueryDeepPartialEntity<User> = {};
    if (updateMeDto.firstName !== undefined) payload.firstName = updateMeDto.firstName;
    if (updateMeDto.lastName !== undefined) payload.lastName = updateMeDto.lastName;
    if (updateMeDto.province !== undefined) payload.province = updateMeDto.province;
    if (updateMeDto.city !== undefined) payload.city = updateMeDto.city;
    if (updateMeDto.nationalCode !== undefined)
      payload.nationalCode = updateMeDto.nationalCode;
    if (updateMeDto.userType !== undefined) payload.userType = updateMeDto.userType;
    if (updateMeDto.companyName !== undefined) payload.companyName = updateMeDto.companyName;
    if (updateMeDto.companyNationalId !== undefined)
      payload.companyNationalId = updateMeDto.companyNationalId;
    if (updateMeDto.role !== undefined) payload.role = updateMeDto.role;
    if (updateMeDto.marketSide !== undefined) payload.marketSide = updateMeDto.marketSide;
    if (updateMeDto.businessCategoryIds !== undefined)
      payload.businessCategoryIds = updateMeDto.businessCategoryIds;

    if (updateMeDto.description !== undefined) {
      const v = updateMeDto.description;
      payload.description =
        v === null || (typeof v === 'string' && !v.trim()) ? null : v.trim();
    }

    if (Object.keys(payload).length > 0) {
      await this.userRepository.update(userId, payload);
    }

    const nextUserType = updateMeDto.userType ?? user.userType;
    if (nextUserType !== UserType.COMPANY) {
      await this.userRepository
        .createQueryBuilder()
        .update(User)
        .set({
          companyName: () => 'NULL',
          companyNationalId: () => 'NULL',
          role: () => 'NULL',
        })
        .where('id = :userId', { userId })
        .execute();
    }

    const updatedUser = await this.findMe(userId);
    const nextVerificationLevel = this.isProfileCompleteForLevel2(updatedUser)
      ? UserVerificationLevel.LEVEL_2_PROFILE_COMPLETED
      : UserVerificationLevel.LEVEL_1_LOGGED_IN;

    if (updatedUser.verificationLevel !== nextVerificationLevel) {
      await this.userRepository.update(userId, {
        verificationLevel: nextVerificationLevel,
      });
      updatedUser.verificationLevel = nextVerificationLevel;
    }

    return updatedUser;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.findOne(id);

    if (updateUserDto.phone) {
      const existing = await this.userRepository.findOne({
        where: { phone: updateUserDto.phone },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('User with this phone already exists');
      }
    }

    await this.userRepository.update(id, updateUserDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.userRepository.delete(id);
  }

  async getMyBillingContext(userId: string) {
    const now = new Date();
    const [subscriptionCatalog, featureCatalog, activeSubscriptions, rawUserFeatures] =
      await Promise.all([
        this.subscriptionPlanRepository.find({
          where: { isActive: true },
          order: { type: 'ASC', durationDays: 'ASC', createdAt: 'ASC' },
          take: 500,
        }),
        this.featurePlanRepository.find({
          where: { isActive: true },
          relations: ['feature'],
          order: { createdAt: 'ASC' },
          take: 500,
        }),
        this.userSubscriptionRepository.find({
          where: { userId, isActive: true, endAt: MoreThan(now) },
          order: { endAt: 'ASC' },
          take: 200,
        }),
        this.userFeatureRepository.find({
          where: { userId },
          relations: ['feature'],
          order: { createdAt: 'DESC' },
          take: 300,
        }),
      ]);

    const activeFeatures = rawUserFeatures.filter((row) => {
      switch (row.feature.valueType) {
        case FeatureValueType.BOOLEAN:
          return row.valueBoolean === true;
        case FeatureValueType.COUNT:
          return (row.remainingCount ?? 0) > 0;
        case FeatureValueType.DURATION: {
          if (!row.endAt || row.endAt <= now) return false;
          if (row.startAt && row.startAt > now) return false;
          return true;
        }
        default:
          return false;
      }
    });

    return {
      subscriptionCatalog: subscriptionCatalog.map((row) => ({
        code: row.code,
        name: row.name,
        type: row.type,
        durationDays: row.durationDays,
        priceAmount: row.priceAmount,
      })),
      featureCatalog: featureCatalog.map((row) => ({
        code: row.code,
        name: row.name,
        featureCode: row.feature.code,
        featureName: row.feature.name,
        valueType: row.valueType,
        activationMode:
          row.valueType === FeatureValueType.BOOLEAN
            ? ('BOOLEAN_FLAG' as const)
            : row.valueType === FeatureValueType.COUNT
              ? ('USAGE_COUNT' as const)
              : ('TIME_WINDOW' as const),
        priceAmount: row.priceAmount,
        grantValueBoolean: row.grantValueBoolean,
        grantCount: row.grantCount,
        grantDurationDays: row.grantDurationDays,
      })),
      activeSubscriptions: activeSubscriptions.map((row) => ({
        type: row.type,
        startAt: row.startAt,
        endAt: row.endAt,
      })),
      activeFeatures: activeFeatures.map((row) => ({
        featureCode: row.feature.code,
        featureName: row.feature.name,
        valueType: row.feature.valueType,
        listingId: row.listingId,
        remainingCount: row.remainingCount,
        startAt: row.startAt,
        endAt: row.endAt,
      })),
    };
  }

  private withAvatarPath(user: User): User {
    return {
      ...user,
      avatarPath: user.avatarFile?.publicPath ?? undefined,
    } as User;
  }

  private looksLikeUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value.trim(),
    );
  }

  /**
   * If `stored` matches a location id, returns its Persian name; if it looks like legacy plain text,
   * returns it as-is; if it looks like an id but is unknown, returns undefined.
   */
  private resolveGeographyLabel(
    stored: string | null | undefined,
    resolveById: (id: string) => string | null,
  ): string | undefined {
    if (!stored?.trim()) {
      return undefined;
    }
    const trimmed = stored.trim();
    const resolved = resolveById(trimmed);
    if (resolved) {
      return resolved;
    }
    if (!this.looksLikeUuid(trimmed)) {
      return trimmed;
    }
    return undefined;
  }

  /**
   * PROFILE → LEVEL_2: `description` is intentionally excluded; optional bio does not gate verification.
   */
  private isProfileCompleteForLevel2(user: User): boolean {
    const hasText = (value?: string | null): boolean =>
      typeof value === 'string' && value.trim().length > 0;

    const hasBaseProfile =
      hasText(user.firstName) &&
      hasText(user.lastName) &&
      hasText(user.nationalCode) &&
      hasText(user.province) &&
      hasText(user.city) &&
      !!user.userType &&
      !!user.marketSide;

    if (!hasBaseProfile) {
      return false;
    }

    if (user.userType === UserType.COMPANY) {
      if (!hasText(user.companyName) || !hasText(user.companyNationalId) || !hasText(user.role)) {
        return false;
      }
    }

    if (user.marketSide === UserMarketSide.SELLER || user.marketSide === UserMarketSide.BOTH) {
      if (!user.businessCategoryIds || user.businessCategoryIds.length === 0) {
        return false;
      }
    }

    return true;
  }
}
