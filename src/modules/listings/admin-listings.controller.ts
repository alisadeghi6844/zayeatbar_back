import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { ListingsService } from './listings.service';
import { AdminRejectListingDto, ListingsQueryDto, UpdateListingDto } from './dto';

@ApiTags('admin-listings')
@Controller('admin/listings')
@AdminOnly()
export class AdminListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all listings for admin (all statuses)' })
  async findAllForAdmin(@Query() query: ListingsQueryDto) {
    return this.listingsService.findAllForAdmin(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single listing (admin: full access to any listing)' })
  async findOneForAdmin(@Param('id', ParseUUIDPipe) id: string) {
    return this.listingsService.findOneForAdmin(id);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve listing by admin' })
  async approve(@Req() req: Request, @Param('id') id: string) {
    return this.listingsService.approveByAdmin(id, req.user!.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit listing by admin (all editable listing fields)' })
  async updateByAdmin(@Param('id') id: string, @Body() dto: UpdateListingDto) {
    return this.listingsService.updateByAdmin(id, dto);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject listing by admin (reason required)' })
  async reject(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: AdminRejectListingDto,
  ) {
    return this.listingsService.rejectByAdmin(id, req.user!.id, dto);
  }
}
