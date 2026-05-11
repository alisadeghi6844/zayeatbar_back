import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, Repository, SelectQueryBuilder } from 'typeorm';
import {
  FeatureValueType,
  PaymentStatus,
  PaymentType,
} from '../../../common/enums';
import { Listing } from '../../listings/entities/listing.entity';
import { PaymentsService } from '../payment/payments.service';
import { FreeAccessService } from '../free-access/free-access.service';
import { PurchaseFeatureDto } from './dto/purchase-feature.dto';
import { GrantFeatureDto } from './dto/grant-feature.dto';
import { Feature } from './entities/feature.entity';
import { UserFeature } from './entities/user-feature.entity';
import type { GrantFeaturePayload } from './types/grant-feature-payload';

@Injectable()
export class FeaturesService {
  constructor(
    @InjectRepository(UserFeature)
    private readonly userFeatureRepo: Repository<UserFeature>,
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
    @InjectRepository(Listing)
    private readonly listingRepo: Repository<Listing>,
    private readonly dataSource: DataSource,
    private readonly paymentsService: PaymentsService,
    private readonly freeAccessService: FreeAccessService,
  ) {}

  private async resolveFeature(code: string): Promise<Feature> {
    const feature = await this.featureRepo.findOne({ where: { code } });
    if (!feature) {
      throw new NotFoundException(`Unknown feature: ${code}`);
    }
    return feature;
  }

  private async assertListingOwned(
    userId: string,
    listingId: string,
  ): Promise<void> {
    const listing = await this.listingRepo.findOne({
      where: { id: listingId, ownerId: userId },
      select: ['id'],
    });
    if (!listing) {
      throw new ForbiddenException('Listing not found or not owned by user');
    }
  }

  private buildValidityWhere(qb: SelectQueryBuilder<UserFeature>, now: Date) {
    qb.andWhere(
      new Brackets((w) => {
        w.where('(f."valueType" = :boolT AND uf."valueBoolean" = true)', {
          boolT: FeatureValueType.BOOLEAN,
        })
          .orWhere(
            '(f."valueType" = :cntT AND COALESCE(uf."remainingCount", 0) > 0)',
            { cntT: FeatureValueType.COUNT },
          )
          .orWhere(
            '(f."valueType" = :durT AND uf."endAt" IS NOT NULL AND uf."endAt" > :now AND (uf."startAt" IS NULL OR uf."startAt" <= :now))',
            { durT: FeatureValueType.DURATION, now },
          );
      }),
    );
  }

  async grantFeature(
    userId: string,
    featureCode: string,
    payload: GrantFeaturePayload,
  ): Promise<UserFeature> {
    const feature = await this.resolveFeature(featureCode);
    if (payload.listingId) {
      await this.assertListingOwned(userId, payload.listingId);
    }

    const row = this.userFeatureRepo.create({
      userId,
      featureId: feature.id,
      listingId: payload.listingId ?? null,
      valueBoolean: null,
      remainingCount: null,
      startAt: null,
      endAt: null,
    });

    switch (feature.valueType) {
      case FeatureValueType.BOOLEAN: {
        if (payload.valueBoolean !== true && payload.valueBoolean !== false) {
          throw new BadRequestException(
            'valueBoolean is required for BOOLEAN features',
          );
        }
        row.valueBoolean = payload.valueBoolean;
        break;
      }
      case FeatureValueType.COUNT: {
        const count = payload.remainingCount;
        if (count === undefined || count === null || count < 1) {
          throw new BadRequestException(
            'remainingCount must be >= 1 for COUNT features',
          );
        }
        row.remainingCount = count;
        break;
      }
      case FeatureValueType.DURATION: {
        let startAt = payload.startAt ?? null;
        let endAt = payload.endAt ?? null;
        if (
          payload.durationDays !== undefined &&
          payload.durationDays !== null
        ) {
          startAt = new Date();
          endAt = new Date(startAt);
          endAt.setUTCDate(endAt.getUTCDate() + payload.durationDays);
        }
        if (!endAt) {
          throw new BadRequestException(
            'endAt or durationDays is required for DURATION features',
          );
        }
        row.startAt = startAt;
        row.endAt = endAt;
        break;
      }
      default:
        throw new BadRequestException('Unsupported feature value type');
    }

    return this.userFeatureRepo.save(row);
  }

  async grantFeatureFromAdminDto(dto: GrantFeatureDto): Promise<UserFeature> {
    const payload: GrantFeaturePayload = {
      listingId: dto.listingId ?? null,
      valueBoolean: dto.valueBoolean,
      remainingCount: dto.remainingCount,
      durationDays: dto.durationDays,
      startAt: dto.startAt ? new Date(dto.startAt) : undefined,
      endAt: dto.endAt ? new Date(dto.endAt) : undefined,
    };
    return this.grantFeature(dto.userId, dto.featureCode, payload);
  }

  async purchase(
    userId: string,
    dto: PurchaseFeatureDto,
  ): Promise<UserFeature> {
    const isFreeWindow = await this.freeAccessService.isGlobalFreeForFeatures();
    const feature = await this.resolveFeature(dto.featureCode);
    if (dto.listingId) {
      await this.assertListingOwned(userId, dto.listingId);
    }

    if (!isFreeWindow) {
      const payment = await this.paymentsService.createAndCharge({
        userId,
        amount: dto.amount,
        type: PaymentType.FEATURE,
      });
      if (payment.status !== PaymentStatus.SUCCESS) {
        throw new BadRequestException('Payment was not successful');
      }
    }

    const payload: GrantFeaturePayload = {
      listingId: dto.listingId ?? null,
    };
    switch (feature.valueType) {
      case FeatureValueType.BOOLEAN:
        payload.valueBoolean = dto.valueBoolean ?? true;
        break;
      case FeatureValueType.COUNT:
        if (dto.count === undefined) {
          throw new BadRequestException(
            'count is required for COUNT feature purchase',
          );
        }
        payload.remainingCount = dto.count;
        break;
      case FeatureValueType.DURATION:
        if (dto.durationDays === undefined) {
          throw new BadRequestException(
            'durationDays is required for DURATION feature purchase',
          );
        }
        payload.durationDays = dto.durationDays;
        break;
      default:
        throw new BadRequestException('Unsupported feature value type');
    }

    return this.grantFeature(userId, dto.featureCode, payload);
  }

  async hasFeature(
    userId: string,
    featureCode: string,
    listingId?: string,
  ): Promise<boolean> {
    const feature = await this.featureRepo.findOne({
      where: { code: featureCode },
    });
    if (!feature) {
      return false;
    }
    const now = new Date();
    const qb = this.userFeatureRepo
      .createQueryBuilder('uf')
      .innerJoin('uf.feature', 'f')
      .where('uf.userId = :userId', { userId })
      .andWhere('f.id = :featureId', { featureId: feature.id });

    if (listingId !== undefined) {
      qb.andWhere('uf.listingId = :listingId', { listingId });
    } else {
      qb.andWhere('uf.listingId IS NULL');
    }

    this.buildValidityWhere(qb, now);
    qb.orderBy('uf.endAt', 'DESC', 'NULLS LAST')
      .addOrderBy('uf.remainingCount', 'DESC')
      .addOrderBy('uf.createdAt', 'DESC')
      .take(1);

    const found = await qb.getOne();
    return !!found;
  }

  async consumeFeature(
    userId: string,
    featureCode: string,
    amount = 1,
    listingId?: string,
  ): Promise<UserFeature> {
    if (amount < 1) {
      throw new BadRequestException('amount must be >= 1');
    }
    const feature = await this.resolveFeature(featureCode);
    if (feature.valueType !== FeatureValueType.COUNT) {
      throw new BadRequestException(
        'consumeFeature applies only to COUNT features',
      );
    }

    return this.dataSource.transaction(async (em) => {
      const qb = em
        .createQueryBuilder(UserFeature, 'uf')
        .innerJoinAndSelect('uf.feature', 'f')
        .setLock('pessimistic_write')
        .where('uf.userId = :userId', { userId })
        .andWhere('f.id = :featureId', { featureId: feature.id })
        .andWhere('f.valueType = :cnt', { cnt: FeatureValueType.COUNT })
        .andWhere('COALESCE(uf.remainingCount, 0) >= :amount', { amount });

      if (listingId !== undefined) {
        qb.andWhere('uf.listingId = :listingId', { listingId });
      } else {
        qb.andWhere('uf.listingId IS NULL');
      }

      qb.orderBy('uf.createdAt', 'ASC');

      const row = await qb.getOne();
      if (!row) {
        throw new BadRequestException('No consumable feature credits found');
      }
      row.remainingCount = (row.remainingCount ?? 0) - amount;
      return em.save(UserFeature, row);
    });
  }

  async getUserFeatures(userId: string): Promise<UserFeature[]> {
    return this.userFeatureRepo.find({
      where: { userId },
      relations: { feature: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }
}
