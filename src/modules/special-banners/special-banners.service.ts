import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FilesService } from '../files/files.service';
import { SPECIAL_BANNER_ACTIVE_DAYS, SPECIAL_BANNER_BUCKET, SPECIAL_BANNER_MAX_ACTIVE } from './special-banner.constants';
import { SpecialBanner, SpecialBannerStatus } from './entities/special-banner.entity';
import {
  AdminSpecialBannersQueryDto,
  AdminRejectSpecialBannerDto,
  AdminUpdateSpecialBannerDto,
  AdminUpdateSpecialBannerExpirationDto,
  CreateSpecialBannerRequestDto,
} from './dto';

type UploadLike = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class SpecialBannersService {
  constructor(
    @InjectRepository(SpecialBanner)
    private readonly repo: Repository<SpecialBanner>,
    private readonly filesService: FilesService,
  ) {}

  private addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  }

  private async assertCanActivateNow(): Promise<void> {
    const now = new Date();
    const activeCount = await this.repo
      .createQueryBuilder('b')
      .where('b.status = :status', { status: SpecialBannerStatus.APPROVED })
      .andWhere('b.isActive = :active', { active: true })
      .andWhere('b.startAt <= :now', { now })
      .andWhere('b.endAt > :now', { now })
      .getCount();

    if (activeCount >= SPECIAL_BANNER_MAX_ACTIVE) {
      throw new ForbiddenException(`Maximum ${SPECIAL_BANNER_MAX_ACTIVE} active banners allowed`);
    }
  }

  async createRequest(
    userId: string,
    dto: CreateSpecialBannerRequestDto,
    image: UploadLike,
  ): Promise<SpecialBanner> {
    if (!image?.buffer) {
      throw new BadRequestException('Image file is required');
    }
    if (!image.mimetype?.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const stored = await this.filesService.saveUpload(image, SPECIAL_BANNER_BUCKET);

    const row = this.repo.create({
      userId,
      title: dto.title.trim(),
      description: dto.description.trim(),
      imageFileId: stored.id,
      status: SpecialBannerStatus.PENDING,
      rejectReason: null,
      startAt: null,
      endAt: null,
      isActive: false,
    });
    return this.repo.save(row);
  }

  async findMyRequests(userId: string): Promise<SpecialBanner[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC', id: 'ASC' },
      relations: { imageFile: true },
    });
  }

  async getActivePublic(): Promise<SpecialBanner[]> {
    const now = new Date();
    return this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.imageFile', 'imageFile')
      .where('b.status = :status', { status: SpecialBannerStatus.APPROVED })
      .andWhere('b.isActive = :active', { active: true })
      .andWhere('b.startAt <= :now', { now })
      .andWhere('b.endAt > :now', { now })
      .orderBy('b.createdAt', 'DESC')
      .limit(SPECIAL_BANNER_MAX_ACTIVE)
      .getMany();
  }

  async adminList(query: AdminSpecialBannersQueryDto): Promise<{
    data: SpecialBanner[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.imageFile', 'imageFile')
      .orderBy('b.createdAt', 'DESC')
      .addOrderBy('b.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.status) {
      qb.andWhere('b.status = :status', { status: query.status });
    }
    if (typeof query.isActive === 'boolean') {
      qb.andWhere('b.isActive = :active', { active: query.isActive });
    }

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit) || 1;
    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async adminFindOne(id: string): Promise<SpecialBanner> {
    const row = await this.repo.findOne({
      where: { id },
      relations: { imageFile: true },
    });
    if (!row) {
      throw new NotFoundException('Special banner not found');
    }
    return row;
  }

  async adminApprove(id: string): Promise<SpecialBanner> {
    const row = await this.adminFindOne(id);
    if (row.status === SpecialBannerStatus.APPROVED && row.isActive) {
      return row;
    }

    await this.assertCanActivateNow();

    const now = new Date();
    row.status = SpecialBannerStatus.APPROVED;
    row.rejectReason = null;
    row.isActive = true;
    row.startAt = now;
    row.endAt = this.addDays(now, SPECIAL_BANNER_ACTIVE_DAYS);
    await this.repo.save(row);
    return this.adminFindOne(id);
  }

  async adminReject(id: string, dto: AdminRejectSpecialBannerDto): Promise<SpecialBanner> {
    const row = await this.adminFindOne(id);
    row.status = SpecialBannerStatus.REJECTED;
    row.rejectReason = dto.reason.trim();
    row.isActive = false;
    row.startAt = null;
    row.endAt = null;
    await this.repo.save(row);
    return this.adminFindOne(id);
  }

  async adminUpdate(id: string, dto: AdminUpdateSpecialBannerDto): Promise<SpecialBanner> {
    const row = await this.adminFindOne(id);
    if (dto.title !== undefined) row.title = dto.title.trim();
    if (dto.description !== undefined) row.description = dto.description.trim();
    await this.repo.save(row);
    return this.adminFindOne(id);
  }

  async adminUpdateExpiration(
    id: string,
    dto: AdminUpdateSpecialBannerExpirationDto,
  ): Promise<SpecialBanner> {
    const row = await this.adminFindOne(id);
    if (row.status !== SpecialBannerStatus.APPROVED || !row.startAt) {
      throw new BadRequestException('Banner must be approved with a startAt to update expiration');
    }

    const newEndAt = new Date(dto.endAt);
    if (!(row.startAt < newEndAt)) {
      throw new BadRequestException('endAt must be after startAt');
    }
    const maxEnd = this.addDays(row.startAt, SPECIAL_BANNER_ACTIVE_DAYS);
    if (newEndAt.getTime() > maxEnd.getTime()) {
      throw new BadRequestException(`endAt cannot be more than ${SPECIAL_BANNER_ACTIVE_DAYS} days after startAt`);
    }

    row.endAt = newEndAt;
    await this.repo.save(row);
    return this.adminFindOne(id);
  }

  async adminReactivate(id: string): Promise<SpecialBanner> {
    const row = await this.adminFindOne(id);
    if (row.status !== SpecialBannerStatus.APPROVED) {
      throw new BadRequestException('Only approved banners can be reactivated');
    }

    await this.assertCanActivateNow();

    const now = new Date();
    row.isActive = true;
    row.startAt = now;
    row.endAt = this.addDays(now, SPECIAL_BANNER_ACTIVE_DAYS);
    await this.repo.save(row);
    return this.adminFindOne(id);
  }
}

