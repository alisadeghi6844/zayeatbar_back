import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BillingCatalogService } from './billing-catalog.service';

@ApiTags('Billing — Catalog')
@Controller('billing/catalog')
export class BillingCatalogController {
  constructor(private readonly billingCatalogService: BillingCatalogService) {}

  @Get('subscription-plans')
  @ApiOperation({
    summary:
      'List active subscription plans for storefront (currently LISTING and TRADING)',
  })
  listSubscriptionPlans() {
    return this.billingCatalogService.listActiveSubscriptionPlans();
  }

  @Get('feature-plans')
  @ApiOperation({
    summary:
      'List active feature plans with activation model (time-window/count/boolean)',
  })
  listFeaturePlans() {
    return this.billingCatalogService.listActiveFeaturePlans();
  }
}
