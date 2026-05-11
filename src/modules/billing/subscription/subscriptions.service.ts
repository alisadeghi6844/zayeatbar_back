import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThan, Repository } from 'typeorm';
import {
  PaymentStatus,
  PaymentType,
  SubscriptionType,
} from '../../../common/enums';
import { PaymentsService } from '../payment/payments.service';
import { FreeAccessService } from '../free-access/free-access.service';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { UserSubscription } from './entities/user-subscription.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(UserSubscription)
    private readonly repo: Repository<UserSubscription>,
    private readonly dataSource: DataSource,
    private readonly paymentsService: PaymentsService,
    private readonly freeAccessService: FreeAccessService,
  ) {}

  async createSubscription(
    userId: string,
    type: SubscriptionType,
    durationDays: number,
  ): Promise<UserSubscription> {
    const startAt = new Date();
    const endAt = new Date(startAt);
    endAt.setUTCDate(endAt.getUTCDate() + durationDays);

    return this.dataSource.transaction(async (em) => {
      const subRepo = em.getRepository(UserSubscription);
      await subRepo.update(
        { userId, type, isActive: true },
        { isActive: false },
      );
      const row = subRepo.create({
        userId,
        type,
        startAt,
        endAt,
        isActive: true,
      });
      return subRepo.save(row);
    });
  }

  async purchase(
    userId: string,
    dto: PurchaseSubscriptionDto,
  ): Promise<UserSubscription> {
    const isFreeWindow = await this.freeAccessService.isGlobalFreeForSubscriptions();
    if (isFreeWindow) {
      return this.createSubscription(userId, dto.type, dto.durationDays);
    }

    const payment = await this.paymentsService.createAndCharge({
      userId,
      amount: dto.amount,
      type: PaymentType.SUBSCRIPTION,
    });
    if (payment.status !== PaymentStatus.SUCCESS) {
      throw new BadRequestException('Payment was not successful');
    }
    return this.createSubscription(userId, dto.type, dto.durationDays);
  }

  async hasActiveSubscription(
    userId: string,
    type: SubscriptionType,
  ): Promise<boolean> {
    const now = new Date();
    const cnt = await this.repo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId })
      .andWhere('s.type = :type', { type })
      .andWhere('s.isActive = :active', { active: true })
      .andWhere('s.endAt > :now', { now })
      .getCount();
    return cnt > 0;
  }

  async getActiveSubscriptions(userId: string): Promise<UserSubscription[]> {
    const now = new Date();
    return this.repo.find({
      where: {
        userId,
        isActive: true,
        endAt: MoreThan(now),
      },
      order: { endAt: 'DESC' },
    });
  }

  async getSubscriptionHistory(userId: string): Promise<UserSubscription[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }

  async expireSubscriptionsCron(): Promise<number> {
    const result = await this.repo
      .createQueryBuilder()
      .update(UserSubscription)
      .set({ isActive: false })
      .where('"isActive" = :active', { active: true })
      .andWhere('"endAt" < :now', { now: new Date() })
      .execute();
    return result.affected ?? 0;
  }
}
