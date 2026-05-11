import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiscountType, FeatureValueType } from '../../common/enums';
import { FeaturesService } from './feature/features.service';
import { FeaturePlan } from './feature/entities/feature-plan.entity';
import { Feature } from './feature/entities/feature.entity';
import { DiscountCode } from './payment/entities/discount-code.entity';
import { UserDiscountCode } from './payment/entities/user-discount-code.entity';
import { SubscriptionPlan } from './subscription/entities/subscription-plan.entity';
import { UserSubscription } from './subscription/entities/user-subscription.entity';
import { SubscriptionsService } from './subscription/subscriptions.service';
import {
  AdminAssignDiscountCodeDto,
  AdminCreateDiscountCodeDto,
  AdminCreateFeaturePlanDto,
  AdminCreateSubscriptionPlanDto,
  AdminGrantFeatureFromPlanDto,
  AdminGrantSubscriptionFromPlanDto,
  AdminRewardUserDto,
  AdminUpdateDiscountCodeDto,
  AdminUpdateFeaturePlanDto,
  AdminUpdateSubscriptionPlanDto,
  AdminUpdateUserSubscriptionDto,
} from './dto/admin-billing.dto';

@Injectable()
export class AdminBillingService {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly subscriptionPlanRepo: Repository<SubscriptionPlan>,
    @InjectRepository(FeaturePlan)
    private readonly featurePlanRepo: Repository<FeaturePlan>,
    @InjectRepository(DiscountCode)
    private readonly discountCodeRepo: Repository<DiscountCode>,
    @InjectRepository(UserDiscountCode)
    private readonly userDiscountCodeRepo: Repository<UserDiscountCode>,
    @InjectRepository(UserSubscription)
    private readonly userSubscriptionRepo: Repository<UserSubscription>,
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly featuresService: FeaturesService,
  ) {}

  private normalizeCode(code: string): string {
    return code.trim().toUpperCase();
  }

  private parseDate(value?: string): Date | null {
    if (!value?.trim()) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date value');
    }
    return date;
  }

  async createSubscriptionPlan(
    dto: AdminCreateSubscriptionPlanDto,
  ): Promise<SubscriptionPlan> {
    const code = this.normalizeCode(dto.code);
    const exists = await this.subscriptionPlanRepo.exists({ where: { code } });
    if (exists) {
      throw new BadRequestException('Subscription plan code already exists');
    }
    const row = this.subscriptionPlanRepo.create({
      code,
      name: dto.name.trim(),
      type: dto.type,
      durationDays: dto.durationDays,
      priceAmount: dto.priceAmount,
      isActive: dto.isActive ?? true,
    });
    return this.subscriptionPlanRepo.save(row);
  }

  listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return this.subscriptionPlanRepo.find({
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }

  async updateSubscriptionPlan(
    id: string,
    dto: AdminUpdateSubscriptionPlanDto,
  ): Promise<SubscriptionPlan> {
    const current = await this.subscriptionPlanRepo.findOne({ where: { id } });
    if (!current) throw new NotFoundException('Subscription plan not found');
    Object.assign(current, {
      name: dto.name?.trim() ?? current.name,
      durationDays: dto.durationDays ?? current.durationDays,
      priceAmount: dto.priceAmount ?? current.priceAmount,
      isActive: dto.isActive ?? current.isActive,
    });
    return this.subscriptionPlanRepo.save(current);
  }

  async createFeaturePlan(dto: AdminCreateFeaturePlanDto): Promise<FeaturePlan> {
    const code = this.normalizeCode(dto.code);
    const exists = await this.featurePlanRepo.exists({ where: { code } });
    if (exists) {
      throw new BadRequestException('Feature plan code already exists');
    }
    const feature = await this.featureRepo.findOne({ where: { id: dto.featureId } });
    if (!feature) throw new NotFoundException('Feature not found');
    if (feature.valueType !== dto.valueType) {
      throw new BadRequestException(
        'Feature valueType and plan valueType must match',
      );
    }
    if (dto.valueType === FeatureValueType.BOOLEAN && dto.grantValueBoolean === undefined) {
      throw new BadRequestException('grantValueBoolean is required for BOOLEAN');
    }
    if (dto.valueType === FeatureValueType.COUNT && !dto.grantCount) {
      throw new BadRequestException('grantCount is required for COUNT');
    }
    if (dto.valueType === FeatureValueType.DURATION && !dto.grantDurationDays) {
      throw new BadRequestException('grantDurationDays is required for DURATION');
    }

    const row = this.featurePlanRepo.create({
      code,
      name: dto.name.trim(),
      featureId: dto.featureId,
      valueType: dto.valueType,
      grantValueBoolean: dto.grantValueBoolean ?? null,
      grantCount: dto.grantCount ?? null,
      grantDurationDays: dto.grantDurationDays ?? null,
      priceAmount: dto.priceAmount,
      isActive: dto.isActive ?? true,
    });
    return this.featurePlanRepo.save(row);
  }

  listFeaturePlans(): Promise<FeaturePlan[]> {
    return this.featurePlanRepo.find({
      relations: { feature: true },
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }

  async updateFeaturePlan(
    id: string,
    dto: AdminUpdateFeaturePlanDto,
  ): Promise<FeaturePlan> {
    const current = await this.featurePlanRepo.findOne({ where: { id } });
    if (!current) throw new NotFoundException('Feature plan not found');
    Object.assign(current, {
      name: dto.name?.trim() ?? current.name,
      grantValueBoolean:
        dto.grantValueBoolean !== undefined
          ? dto.grantValueBoolean
          : current.grantValueBoolean,
      grantCount: dto.grantCount ?? current.grantCount,
      grantDurationDays: dto.grantDurationDays ?? current.grantDurationDays,
      priceAmount: dto.priceAmount ?? current.priceAmount,
      isActive: dto.isActive ?? current.isActive,
    });
    return this.featurePlanRepo.save(current);
  }

  async createDiscountCode(dto: AdminCreateDiscountCodeDto): Promise<DiscountCode> {
    const code = this.normalizeCode(dto.code);
    const exists = await this.discountCodeRepo.exists({ where: { code } });
    if (exists) throw new BadRequestException('Discount code already exists');
    if (dto.type === DiscountType.PERCENT && dto.value > 100) {
      throw new BadRequestException('Percent discount cannot exceed 100');
    }
    const startsAt = this.parseDate(dto.startsAt);
    const endsAt = this.parseDate(dto.endsAt);
    if (startsAt && endsAt && startsAt >= endsAt) {
      throw new BadRequestException('startsAt must be before endsAt');
    }
    const row = this.discountCodeRepo.create({
      code,
      name: dto.name.trim(),
      type: dto.type,
      value: dto.value,
      target: dto.target,
      startsAt,
      endsAt,
      maxTotalUses: dto.maxTotalUses ?? null,
      maxUsesPerUser: dto.maxUsesPerUser ?? null,
      isActive: dto.isActive ?? true,
    });
    return this.discountCodeRepo.save(row);
  }

  listDiscountCodes(): Promise<DiscountCode[]> {
    return this.discountCodeRepo.find({
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }

  async updateDiscountCode(
    id: string,
    dto: AdminUpdateDiscountCodeDto,
  ): Promise<DiscountCode> {
    const current = await this.discountCodeRepo.findOne({ where: { id } });
    if (!current) throw new NotFoundException('Discount code not found');
    if (
      current.type === DiscountType.PERCENT &&
      dto.value !== undefined &&
      dto.value > 100
    ) {
      throw new BadRequestException('Percent discount cannot exceed 100');
    }

    const startsAt =
      dto.startsAt !== undefined ? this.parseDate(dto.startsAt) : current.startsAt;
    const endsAt = dto.endsAt !== undefined ? this.parseDate(dto.endsAt) : current.endsAt;
    if (startsAt && endsAt && startsAt >= endsAt) {
      throw new BadRequestException('startsAt must be before endsAt');
    }

    Object.assign(current, {
      name: dto.name?.trim() ?? current.name,
      value: dto.value ?? current.value,
      startsAt,
      endsAt,
      maxTotalUses: dto.maxTotalUses ?? current.maxTotalUses,
      maxUsesPerUser: dto.maxUsesPerUser ?? current.maxUsesPerUser,
      isActive: dto.isActive ?? current.isActive,
    });
    return this.discountCodeRepo.save(current);
  }

  async assignDiscountCode(dto: AdminAssignDiscountCodeDto): Promise<UserDiscountCode> {
    const code = this.normalizeCode(dto.code);
    const discount = await this.discountCodeRepo.findOne({ where: { code } });
    if (!discount) throw new NotFoundException('Discount code not found');
    const row = this.userDiscountCodeRepo.create({
      userId: dto.userId,
      discountCodeId: discount.id,
      assignedAt: new Date(),
      useCount: 0,
      isActive: true,
      note: dto.note?.trim() || null,
    });
    return this.userDiscountCodeRepo.save(row);
  }

  listUserDiscountCodes(userId: string): Promise<UserDiscountCode[]> {
    return this.userDiscountCodeRepo.find({
      where: { userId },
      relations: { discountCode: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }

  async grantSubscriptionFromPlan(
    dto: AdminGrantSubscriptionFromPlanDto,
  ): Promise<UserSubscription> {
    const code = this.normalizeCode(dto.planCode);
    const plan = await this.subscriptionPlanRepo.findOne({
      where: { code, isActive: true },
    });
    if (!plan) throw new NotFoundException('Active subscription plan not found');
    return this.subscriptionsService.createSubscription(
      dto.userId,
      plan.type,
      plan.durationDays,
    );
  }

  async grantFeatureFromPlan(dto: AdminGrantFeatureFromPlanDto) {
    const code = this.normalizeCode(dto.planCode);
    const plan = await this.featurePlanRepo.findOne({
      where: { code, isActive: true },
      relations: { feature: true },
    });
    if (!plan) throw new NotFoundException('Active feature plan not found');
    return this.featuresService.grantFeature(dto.userId, plan.feature.code, {
      listingId: dto.listingId ?? null,
      valueBoolean: plan.grantValueBoolean ?? undefined,
      remainingCount: plan.grantCount ?? undefined,
      durationDays: plan.grantDurationDays ?? undefined,
    });
  }

  listUserSubscriptions(userId: string): Promise<UserSubscription[]> {
    return this.userSubscriptionRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }

  async updateUserSubscription(
    id: string,
    dto: AdminUpdateUserSubscriptionDto,
  ): Promise<UserSubscription> {
    const row = await this.userSubscriptionRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('User subscription not found');
    if (dto.startAt !== undefined) {
      row.startAt = this.parseDate(dto.startAt) ?? row.startAt;
    }
    if (dto.endAt !== undefined) {
      const endAt = this.parseDate(dto.endAt);
      if (!endAt) throw new BadRequestException('endAt is required');
      row.endAt = endAt;
    }
    if (dto.isActive !== undefined) {
      row.isActive = dto.isActive;
    }
    if (row.startAt >= row.endAt) {
      throw new BadRequestException('startAt must be before endAt');
    }
    return this.userSubscriptionRepo.save(row);
  }

  listUserFeatures(userId: string) {
    return this.featuresService.getUserFeatures(userId);
  }

  async rewardUser(dto: AdminRewardUserDto) {
    const result: Record<string, unknown> = { userId: dto.userId };
    if (dto.subscriptionPlanCode) {
      result.subscription = await this.grantSubscriptionFromPlan({
        userId: dto.userId,
        planCode: dto.subscriptionPlanCode,
      });
    }
    if (dto.featurePlanCode) {
      result.feature = await this.grantFeatureFromPlan({
        userId: dto.userId,
        planCode: dto.featurePlanCode,
        listingId: dto.listingId,
      });
    }
    if (dto.discountCode) {
      result.discount = await this.assignDiscountCode({
        userId: dto.userId,
        code: dto.discountCode,
        note: dto.note,
      });
    }
    if (Object.keys(result).length === 1) {
      throw new BadRequestException(
        'At least one reward item is required (subscription, feature, or discount)',
      );
    }
    return result;
  }
}
