import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BannerPosition } from '../../../common/enums';
import { CreateBannerDto } from './dto/create-banner.dto';
import { Banner } from './entities/banner.entity';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private readonly repo: Repository<Banner>,
  ) {}

  async createBanner(userId: string, dto: CreateBannerDto): Promise<Banner> {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);
    if (!(startAt < endAt)) {
      throw new BadRequestException('startAt must be before endAt');
    }
    const row = this.repo.create({
      userId,
      image: dto.image,
      link: dto.link,
      position: dto.position,
      startAt,
      endAt,
      isActive: true,
    });
    return this.repo.save(row);
  }

  async getActiveBanners(position: BannerPosition): Promise<Banner[]> {
    const now = new Date();
    return this.repo
      .createQueryBuilder('b')
      .where('b.position = :position', { position })
      .andWhere('b.isActive = :active', { active: true })
      .andWhere('b.startAt <= :now', { now })
      .andWhere('b.endAt > :now', { now })
      .orderBy('b.createdAt', 'DESC')
      .getMany();
  }

  async expireBanners(): Promise<number> {
    const result = await this.repo
      .createQueryBuilder()
      .update(Banner)
      .set({ isActive: false })
      .where('"isActive" = :active', { active: true })
      .andWhere('"endAt" < :now', { now: new Date() })
      .execute();
    return result.affected ?? 0;
  }
}
