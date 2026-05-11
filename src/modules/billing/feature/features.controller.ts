import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { ConsumeFeatureDto } from './dto/consume-feature.dto';
import { PurchaseFeatureDto } from './dto/purchase-feature.dto';
import { FeaturesService } from './features.service';

@ApiTags('Billing — Features')
@Controller('billing/features')
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Feature grants for the authenticated user' })
  getMine(@Req() req: Request) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.featuresService.getUserFeatures(userId);
  }

  @Post('purchase')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Pay then grant a feature entitlement' })
  purchase(@Req() req: Request, @Body() dto: PurchaseFeatureDto) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.featuresService.purchase(userId, dto);
  }

  @Post(':code/consume')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consume COUNT credits for a feature code' })
  consume(
    @Req() req: Request,
    @Param('code') code: string,
    @Body() dto: ConsumeFeatureDto,
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.featuresService.consumeFeature(
      userId,
      code,
      dto.amount ?? 1,
      dto.listingId,
    );
  }
}
