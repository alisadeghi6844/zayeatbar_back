import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateGlobalFreeAccessWindowDto,
  UpdateGlobalFreeAccessWindowDto,
} from './dto/global-free-access.dto';
import { GlobalFreeAccessWindow } from './entities/global-free-access-window.entity';

@Injectable()
export class FreeAccessService {
  constructor(
    @InjectRepository(GlobalFreeAccessWindow)
    private readonly repo: Repository<GlobalFreeAccessWindow>,
  ) {}

  private parseDate(value: string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date value');
    }
    return date;
  }

  async createGlobalWindow(
    dto: CreateGlobalFreeAccessWindowDto,
  ): Promise<GlobalFreeAccessWindow> {
    const startsAt = this.parseDate(dto.startsAt);
    const endsAt = this.parseDate(dto.endsAt);
    if (startsAt >= endsAt) {
      throw new BadRequestException('startsAt must be before endsAt');
    }
    const row = this.repo.create({
      startsAt,
      endsAt,
      isActive: dto.isActive ?? true,
      note: dto.note?.trim() || null,
      appliesToSubscriptions: dto.appliesToSubscriptions ?? true,
      appliesToFeatures: dto.appliesToFeatures ?? true,
    });
    return this.repo.save(row);
  }

  listGlobalWindows(): Promise<GlobalFreeAccessWindow[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }

  async updateGlobalWindow(
    id: string,
    dto: UpdateGlobalFreeAccessWindowDto,
  ): Promise<GlobalFreeAccessWindow> {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Global free access window not found');

    const startsAt =
      dto.startsAt !== undefined ? this.parseDate(dto.startsAt) : row.startsAt;
    const endsAt = dto.endsAt !== undefined ? this.parseDate(dto.endsAt) : row.endsAt;
    if (startsAt >= endsAt) {
      throw new BadRequestException('startsAt must be before endsAt');
    }

    row.startsAt = startsAt;
    row.endsAt = endsAt;
    row.isActive = dto.isActive ?? row.isActive;
    row.appliesToSubscriptions =
      dto.appliesToSubscriptions ?? row.appliesToSubscriptions;
    row.appliesToFeatures = dto.appliesToFeatures ?? row.appliesToFeatures;
    row.note = dto.note !== undefined ? dto.note.trim() || null : row.note;

    return this.repo.save(row);
  }

  async isGlobalFreeForSubscriptions(now = new Date()): Promise<boolean> {
    const cnt = await this.repo
      .createQueryBuilder('w')
      .where('w.isActive = true')
      .andWhere('w.appliesToSubscriptions = true')
      .andWhere('w.startsAt <= :now', { now })
      .andWhere('w.endsAt > :now', { now })
      .getCount();
    return cnt > 0;
  }

  async isGlobalFreeForFeatures(now = new Date()): Promise<boolean> {
    const cnt = await this.repo
      .createQueryBuilder('w')
      .where('w.isActive = true')
      .andWhere('w.appliesToFeatures = true')
      .andWhere('w.startsAt <= :now', { now })
      .andWhere('w.endsAt > :now', { now })
      .getCount();
    return cnt > 0;
  }
}
