import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { AdminGuard } from '../../common/guards/admin.guard';
import { Listing } from '../listings/entities/listing.entity';
import { PAYMENT_GATEWAY } from './billing.constants';
import { BillingAccessHelper } from './billing-access.helper';
import { AdminBillingController } from './admin-billing.controller';
import { AdminBillingService } from './admin-billing.service';
import { BillingCatalogController } from './catalog/billing-catalog.controller';
import { BillingCatalogService } from './catalog/billing-catalog.service';
import { BannersController } from './banner/banners.controller';
import { BannersService } from './banner/banners.service';
import { Banner } from './banner/entities/banner.entity';
import { FeaturesController } from './feature/features.controller';
import { FeaturesService } from './feature/features.service';
import { Feature } from './feature/entities/feature.entity';
import { FeaturePlan } from './feature/entities/feature-plan.entity';
import { UserFeature } from './feature/entities/user-feature.entity';
import { FreeAccessService } from './free-access/free-access.service';
import { GlobalFreeAccessWindow } from './free-access/entities/global-free-access-window.entity';
import { MockPaymentGateway } from './payment/gateways/mock-payment.gateway';
import { DiscountCode } from './payment/entities/discount-code.entity';
import { Payment } from './payment/entities/payment.entity';
import { UserDiscountCode } from './payment/entities/user-discount-code.entity';
import { PaymentsController } from './payment/payments.controller';
import { PaymentsService } from './payment/payments.service';
import { SubscriptionsController } from './subscription/subscriptions.controller';
import { SubscriptionsService } from './subscription/subscriptions.service';
import { SubscriptionPlan } from './subscription/entities/subscription-plan.entity';
import { UserSubscription } from './subscription/entities/user-subscription.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      UserSubscription,
      SubscriptionPlan,
      Feature,
      FeaturePlan,
      UserFeature,
      Payment,
      DiscountCode,
      UserDiscountCode,
      GlobalFreeAccessWindow,
      Banner,
      Listing,
    ]),
  ],
  controllers: [
    BillingCatalogController,
    SubscriptionsController,
    FeaturesController,
    PaymentsController,
    BannersController,
    AdminBillingController,
  ],
  providers: [
    SubscriptionsService,
    FeaturesService,
    PaymentsService,
    BannersService,
    AdminBillingService,
    BillingCatalogService,
    FreeAccessService,
    BillingAccessHelper,
    AdminGuard,
    { provide: PAYMENT_GATEWAY, useClass: MockPaymentGateway },
  ],
  exports: [
    TypeOrmModule,
    SubscriptionsService,
    FeaturesService,
    PaymentsService,
    BannersService,
    BillingAccessHelper,
  ],
})
export class BillingModule {}
