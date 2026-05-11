import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../../common/guards/auth.guard';
import { ActiveBannersQueryDto } from './dto/active-banners-query.dto';
import { CreateBannerDto } from './dto/create-banner.dto';
import { BannersService } from './banners.service';

@ApiTags('Billing — Banners')
@Controller('billing/banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get('active')
  @ApiOperation({ summary: 'Public active banners for a slot' })
  getActive(@Query() query: ActiveBannersQueryDto) {
    return this.bannersService.getActiveBanners(query.position);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a banner campaign for the authenticated user',
  })
  create(@Req() req: Request, @Body() dto: CreateBannerDto) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    return this.bannersService.createBanner(userId, dto);
  }
}
