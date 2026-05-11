import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import {
  AdminRejectSpecialBannerDto,
  AdminSpecialBannersQueryDto,
  AdminUpdateSpecialBannerDto,
  AdminUpdateSpecialBannerExpirationDto,
  SpecialBannerResponseDto,
} from './dto';
import { SpecialBannersService } from './special-banners.service';
import { SpecialBanner } from './entities/special-banner.entity';
import { StoredFileResponseDto } from '../files/dto/stored-file-response.dto';
import { StoredFile } from '../files/entities/stored-file.entity';

@ApiTags('admin-special-banners')
@Controller('admin/special-banners')
@AdminOnly()
export class AdminSpecialBannersController {
  constructor(private readonly service: SpecialBannersService) {}

  private toFileResponse(file: StoredFile): StoredFileResponseDto {
    return {
      id: file.id,
      originalName: file.originalName,
      fileName: file.fileName,
      mimeType: file.mimeType,
      size: file.size,
      diskPath: file.diskPath,
      publicPath: file.publicPath,
      bucket: file.bucket,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt,
    };
  }

  private toResponse(row: SpecialBanner): SpecialBannerResponseDto {
    return {
      id: row.id,
      userId: row.userId,
      title: row.title,
      description: row.description,
      status: row.status,
      rejectReason: row.rejectReason,
      startAt: row.startAt,
      endAt: row.endAt,
      isActive: row.isActive,
      image: this.toFileResponse(row.imageFile),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  @Get()
  @ApiOperation({ summary: 'List special banners (admin)' })
  async list(@Query() query: AdminSpecialBannersQueryDto) {
    const res = await this.service.adminList(query);
    return {
      ...res,
      data: res.data.map((r) => this.toResponse(r)),
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get special banner by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminFindOne(id);
    return this.toResponse(row);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit special banner content (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateSpecialBannerDto,
  ): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminUpdate(id, dto);
    return this.toResponse(row);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve and activate for 10 days (admin)' })
  async approve(@Param('id', ParseUUIDPipe) id: string): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminApprove(id);
    return this.toResponse(row);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject with reason (admin)' })
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminRejectSpecialBannerDto,
  ): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminReject(id, dto);
    return this.toResponse(row);
  }

  @Patch(':id/expiration')
  @ApiOperation({ summary: 'Update endAt (cannot exceed 10 days from startAt) (admin)' })
  async updateExpiration(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateSpecialBannerExpirationDto,
  ): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminUpdateExpiration(id, dto);
    return this.toResponse(row);
  }

  @Post(':id/reactivate')
  @ApiOperation({ summary: 'Reactivate (start now, 10 days) after expiration (admin)' })
  async reactivate(@Param('id', ParseUUIDPipe) id: string): Promise<SpecialBannerResponseDto> {
    const row = await this.service.adminReactivate(id);
    return this.toResponse(row);
  }
}

