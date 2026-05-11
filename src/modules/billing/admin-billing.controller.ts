import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { AdminBillingService } from './admin-billing.service';
import { BannersService } from './banner/banners.service';
import {
  AdminAssignDiscountCodeDto,
  AdminBillingPageQueryDto,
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
import {
  CreateGlobalFreeAccessWindowDto,
  UpdateGlobalFreeAccessWindowDto,
} from './free-access/dto/global-free-access.dto';
import { FreeAccessService } from './free-access/free-access.service';
import { GrantFeatureDto } from './feature/dto/grant-feature.dto';
import { FeaturesService } from './feature/features.service';
import { CreatePaymentDto } from './payment/dto/create-payment.dto';
import { PaymentsService } from './payment/payments.service';
import { AdminCreateSubscriptionDto } from './subscription/dto/admin-create-subscription.dto';
import { SubscriptionsService } from './subscription/subscriptions.service';

@ApiTags('Admin — Billing')
@Controller('admin/billing')
export class AdminBillingController {
  constructor(
    private readonly adminBillingService: AdminBillingService,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly featuresService: FeaturesService,
    private readonly paymentsService: PaymentsService,
    private readonly bannersService: BannersService,
    private readonly freeAccessService: FreeAccessService,
  ) {}

  @Get('catalog/subscription-plans')
  @AdminOnly()
  @ApiOperation({ summary: 'List subscription plans (admin pricing catalog)' })
  listSubscriptionPlans() {
    return this.adminBillingService.listSubscriptionPlans();
  }

  @Post('catalog/subscription-plans')
  @AdminOnly()
  @ApiOperation({ summary: 'Create subscription plan' })
  createSubscriptionPlan(@Body() dto: AdminCreateSubscriptionPlanDto) {
    return this.adminBillingService.createSubscriptionPlan(dto);
  }

  @Patch('catalog/subscription-plans/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Update subscription plan' })
  updateSubscriptionPlan(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateSubscriptionPlanDto,
  ) {
    return this.adminBillingService.updateSubscriptionPlan(id, dto);
  }

  @Get('catalog/feature-plans')
  @AdminOnly()
  @ApiOperation({ summary: 'List feature plans (admin pricing catalog)' })
  listFeaturePlans() {
    return this.adminBillingService.listFeaturePlans();
  }

  @Post('catalog/feature-plans')
  @AdminOnly()
  @ApiOperation({ summary: 'Create feature plan' })
  createFeaturePlan(@Body() dto: AdminCreateFeaturePlanDto) {
    return this.adminBillingService.createFeaturePlan(dto);
  }

  @Patch('catalog/feature-plans/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Update feature plan' })
  updateFeaturePlan(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateFeaturePlanDto,
  ) {
    return this.adminBillingService.updateFeaturePlan(id, dto);
  }

  @Get('discount-codes')
  @AdminOnly()
  @ApiOperation({ summary: 'List discount codes (admin)' })
  listDiscountCodes(@Query() _query: AdminBillingPageQueryDto) {
    return this.adminBillingService.listDiscountCodes();
  }

  @Post('discount-codes')
  @AdminOnly()
  @ApiOperation({ summary: 'Create discount code' })
  createDiscountCode(@Body() dto: AdminCreateDiscountCodeDto) {
    return this.adminBillingService.createDiscountCode(dto);
  }

  @Patch('discount-codes/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Update discount code' })
  updateDiscountCode(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateDiscountCodeDto,
  ) {
    return this.adminBillingService.updateDiscountCode(id, dto);
  }

  @Post('discount-codes/assign')
  @AdminOnly()
  @ApiOperation({ summary: 'Assign discount code to a user' })
  assignDiscountCode(@Body() dto: AdminAssignDiscountCodeDto) {
    return this.adminBillingService.assignDiscountCode(dto);
  }

  @Get('users/:userId/subscriptions')
  @AdminOnly()
  @ApiOperation({ summary: 'Get subscription history of a user' })
  getUserSubscriptions(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.adminBillingService.listUserSubscriptions(userId);
  }

  @Patch('users/subscriptions/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Edit a user subscription window/status' })
  updateUserSubscription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateUserSubscriptionDto,
  ) {
    return this.adminBillingService.updateUserSubscription(id, dto);
  }

  @Get('users/:userId/features')
  @AdminOnly()
  @ApiOperation({ summary: 'Get feature grants of a user' })
  getUserFeatures(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.adminBillingService.listUserFeatures(userId);
  }

  @Get('users/:userId/discount-codes')
  @AdminOnly()
  @ApiOperation({ summary: 'Get assigned discount codes of a user' })
  getUserDiscountCodes(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.adminBillingService.listUserDiscountCodes(userId);
  }

  @Post('rewards')
  @AdminOnly()
  @ApiOperation({
    summary: 'Reward user with subscription/feature/discount in one call',
  })
  rewardUser(@Body() dto: AdminRewardUserDto) {
    return this.adminBillingService.rewardUser(dto);
  }

  @Post('subscriptions/from-plan')
  @AdminOnly()
  @ApiOperation({ summary: 'Grant subscription from a managed admin plan' })
  grantSubscriptionFromPlan(@Body() dto: AdminGrantSubscriptionFromPlanDto) {
    return this.adminBillingService.grantSubscriptionFromPlan(dto);
  }

  @Post('features/from-plan')
  @AdminOnly()
  @ApiOperation({ summary: 'Grant feature from a managed admin plan' })
  grantFeatureFromPlan(@Body() dto: AdminGrantFeatureFromPlanDto) {
    return this.adminBillingService.grantFeatureFromPlan(dto);
  }

  @Get('free-access/global')
  @AdminOnly()
  @ApiOperation({ summary: 'List global free-access windows for all users' })
  listGlobalFreeAccessWindows() {
    return this.freeAccessService.listGlobalWindows();
  }

  @Post('free-access/global')
  @AdminOnly()
  @ApiOperation({
    summary: 'Create global free-access window (all users, time-based)',
  })
  createGlobalFreeAccessWindow(@Body() dto: CreateGlobalFreeAccessWindowDto) {
    return this.freeAccessService.createGlobalWindow(dto);
  }

  @Patch('free-access/global/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Update global free-access window' })
  updateGlobalFreeAccessWindow(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGlobalFreeAccessWindowDto,
  ) {
    return this.freeAccessService.updateGlobalWindow(id, dto);
  }

  @Post('subscriptions')
  @AdminOnly()
  @ApiOperation({
    summary: 'Grant a subscription window without running a gateway charge',
  })
  grantSubscription(@Body() dto: AdminCreateSubscriptionDto) {
    return this.subscriptionsService.createSubscription(
      dto.userId,
      dto.type,
      dto.durationDays,
    );
  }

  @Post('features/grant')
  @AdminOnly()
  @ApiOperation({ summary: 'Manually grant a feature entitlement' })
  grantFeature(@Body() dto: GrantFeatureDto) {
    return this.featuresService.grantFeatureFromAdminDto(dto);
  }

  @Post('payments')
  @AdminOnly()
  @ApiOperation({
    summary:
      'Create a payment record (e.g. reconciliation or external PSP callback)',
  })
  createPayment(@Req() req: Request, @Body() dto: CreatePaymentDto) {
    const adminId = req.user?.id;
    if (!adminId) {
      throw new UnauthorizedException();
    }
    if (!dto.userId) {
      throw new BadRequestException('userId is required');
    }
    return this.paymentsService.createPaymentRecord(dto, adminId, {
      allowUserIdOverride: true,
    });
  }

  @Post('payments/:id/charge')
  @AdminOnly()
  @ApiOperation({
    summary: 'Run the configured gateway against a pending payment',
  })
  chargePayment(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.chargeExisting(id);
  }

  @Post('jobs/expire')
  @AdminOnly()
  @ApiOperation({
    summary: 'Deactivate expired subscriptions and banners (cron hook)',
  })
  
  async runExpirationJobs() {
    const [subscriptions, banners] = await Promise.all([
      this.subscriptionsService.expireSubscriptionsCron(),
      this.bannersService.expireBanners(),
    ]);
    return {
      subscriptionsDeactivated: subscriptions,
      bannersDeactivated: banners,
    };
  }
}
