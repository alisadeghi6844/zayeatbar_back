import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { PurchaseSubscriptionDto } from './dto/purchase-subscription.dto';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('Billing — Subscriptions')
@Controller('billing/subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('active')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Current non-expired subscriptions for the authenticated user',
  })
  getActive(@Req() req: Request) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.subscriptionsService.getActiveSubscriptions(userId);
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subscription history for the authenticated user' })
  getHistory(@Req() req: Request) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.subscriptionsService.getSubscriptionHistory(userId);
  }

  @Post('purchase')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Charge via configured gateway then activate a subscription window',
  })
  purchase(@Req() req: Request, @Body() dto: PurchaseSubscriptionDto) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.subscriptionsService.purchase(userId, dto);
  }
}
