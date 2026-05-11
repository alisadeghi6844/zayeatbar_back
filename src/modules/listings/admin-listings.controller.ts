import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { SuperAdminOnly } from '../../common/decorators/super-admin-only.decorator';
import { ListingsService } from './listings.service';
import {
  AdminCreateListingForUserDto,
  AdminRefreshExpirationDto,
  AdminRejectListingDto,
  AdminSetHomepageVisibilityDto,
  CreateListingDto,
  ListingsQueryDto,
  UpdateListingDto,
} from './dto';
import { FilesService } from '../files/files.service';
import { LISTING_IMAGE_MAX_TOTAL_BYTES } from './listings.constants';

@ApiTags('admin-listings')
@Controller('admin/listings')
export class AdminListingsController {
  constructor(
    private readonly listingsService: ListingsService,
    private readonly filesService: FilesService,
  ) {}

  @Get()
  @AdminOnly()
  @ApiOperation({ summary: 'Get all listings for admin (all statuses)' })
  async findAllForAdmin(@Query() query: ListingsQueryDto) {
    return this.listingsService.findAllForAdmin(query);
  }

  @Post()
  @SuperAdminOnly()
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      limits: { fileSize: LISTING_IMAGE_MAX_TOTAL_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: AdminCreateListingForUserDto })
  @ApiOperation({
    summary: 'Create listing for user by userId or phone (SUPER_ADMIN only)',
    description:
      'تمام فیلدهای ساخت آگهی را می‌گیرد. برای تعیین مالک آگهی، ارسال یکی از userId یا phone الزامی است.',
  })
  async createForUser(
    @Req() req: Request,
    @Body() dto: AdminCreateListingForUserDto,
    @UploadedFiles()
    images?: Array<{
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    }>,
  ) {
    const { userId, phone, companyName, ...rest } = dto;
    const created = await this.listingsService.createListingForUserByReference(
      rest as CreateListingDto,
      { adminId: req.user!.id, userId, phone, companyName },
    );
    if (!images?.length) {
      return created;
    }

    const imageFiles = images.filter((file) => file?.mimetype?.startsWith('image/'));
    if (!imageFiles.length) {
      throw new BadRequestException('At least one valid image file is required');
    }
    this.listingsService.validateRawListingImageFiles(imageFiles);

    const storedFiles = await Promise.all(
      imageFiles.map((file) => this.filesService.saveUpload(file, 'listing-images')),
    );
    const fileIds = storedFiles.map((file) => file.id);

    return this.listingsService.addImagesByAdmin(created.id, fileIds, fileIds[0]);
  }

  @Get(':id')
  @AdminOnly()
  @ApiOperation({ summary: 'Get single listing (admin: full access to any listing)' })
  async findOneForAdmin(@Param('id', ParseUUIDPipe) id: string) {
    return this.listingsService.findOneForAdmin(id);
  }

  @Delete(':id')
  @AdminOnly()
  @ApiOperation({ summary: 'Delete listing by admin' })
  async deleteByAdmin(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.listingsService.deleteByAdmin(id, req.user!.id);
    return { success: true };
  }

  @Patch(':id/approve')
  @AdminOnly()
  @ApiOperation({ summary: 'Approve listing by admin' })
  async approve(@Req() req: Request, @Param('id') id: string) {
    return this.listingsService.approveByAdmin(id, req.user!.id);
  }

  @Patch(':id')
  @AdminOnly()
  @ApiOperation({ summary: 'Edit listing by admin (all editable listing fields)' })
  async updateByAdmin(@Param('id') id: string, @Body() dto: UpdateListingDto) {
    return this.listingsService.updateByAdmin(id, dto);
  }

  @Patch(':id/reject')
  @AdminOnly()
  @ApiOperation({ summary: 'Reject listing by reason (required)' })
  async reject(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: AdminRejectListingDto,
  ) {
    return this.listingsService.rejectByAdmin(id, req.user!.id, dto);
  }

  @Patch(':id/homepage-visibility')
  @AdminOnly()
  @ApiOperation({ summary: 'Set listing homepage visibility flag (admin)' })
  async setHomepageVisibility(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminSetHomepageVisibilityDto,
  ) {
    return this.listingsService.setHomepageVisibilityByAdmin(
      id,
      req.user!.id,
      dto.showOnHomePage,
    );
  }

  @Patch(':id/refresh-expiration')
  @AdminOnly()
  @ApiOperation({
    summary: 'تمدید زمان انقضای آگهی',
    description: 'این endpoint زمان انقضای آگهی را تمدید می‌کند. اگر days ارسال نشود، از مقدار پیش‌فرض env استفاده می‌شود.',
  })
  async refreshExpiration(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminRefreshExpirationDto,
  ) {
    return this.listingsService.refreshExpirationByAdmin(id, req.user!.id, dto.days);
  }
}
