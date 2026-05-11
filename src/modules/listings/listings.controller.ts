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
  UnauthorizedException,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard, OptionalAuthGuard } from '../../common/guards/auth.guard';
import { ListingsService } from './listings.service';
import {
  CreateListingDto,
  ListingsQueryDto,
  ListingsRelatedQueryDto,
  SearchSuggestionQueryDto,
  UpdateListingDto,
} from './dto';
import { FilesService } from '../files/files.service';
import { LISTING_IMAGE_MAX_TOTAL_BYTES } from './listings.constants';

@ApiTags('listings')
@Controller('listings')
export class ListingsController {
  constructor(
    private readonly listingsService: ListingsService,
    private readonly filesService: FilesService,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      limits: { fileSize: LISTING_IMAGE_MAX_TOTAL_BYTES },
    }),
  )
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateListingDto })
  @ApiOperation({ summary: 'Create a new listing (status defaults to PENDING)' })
  async create(
    @Req() req: Request,
    @Body() dto: CreateListingDto,
    @UploadedFiles()
    images?: Array<{
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    }>,
  ) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    const created = await this.listingsService.create(ownerId, dto);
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

    // First image in submitted array is considered primary.
    return this.listingsService.addImages(ownerId, created.id, fileIds, fileIds[0]);
  }

  @Get('my')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user listings (includes reject reason)',
    description: [
      'Query uses `ListingsQueryDto` (filters + optional sort).',
      '',
      '**Sort by date (`createdAt`)** — send `sortBy` + optional `sortOrder` (`asc` | `desc`; default `desc` when `sortBy` is set):',
      '- Newest first (same as default): `GET /listings/my?sortBy=createdAt&sortOrder=desc`',
      '- Oldest first: `GET /listings/my?sortBy=createdAt&sortOrder=asc`',
      '- Default when both omitted: newest first (`createdAt` desc), same as legacy `sort=NEWEST`.',
      '',
      'If `sortBy` is omitted, you can still use legacy `sort=NEWEST|OLDEST|PRICE_DESC|PRICE_ASC`. When `sortBy` is present, it overrides `sort`.',
    ].join('\n'),
  })
  async findMyListings(@Req() req: Request, @Query() query: ListingsQueryDto) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    return this.listingsService.findMine(ownerId, query);
  }

  @Get('my/all')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all current user listings (all statuses and states)' })
  async findAllMyListings(@Req() req: Request, @Query() query: ListingsQueryDto) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    return this.listingsService.findMine(ownerId, query);
  }

  @Get('my/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get one of current user listings (any status, expiry, isActive)',
  })
  async findOneMine(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    return this.listingsService.findOneMine(ownerId, id);
  }

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all approved listings for public/client side',
    description:
      'Optional `Authorization: Bearer`: when valid, each row may include `owner` plus `contactPhone` on the listing; without auth those are omitted. Filter by publisher with query `ownerId` (UUID of `users.id`).',
  })
  async findAll(@Req() req: Request, @Query() query: ListingsQueryDto) {
    const includeOwner = !!req.user?.id;
    return this.listingsService.findAll(query, { includeOwner });
  }

  @Get('suggestions')
  @ApiOperation({
    summary: 'پیشنهادات جستجو - حداکثر ۱۰ پیشنهاد',
    description: [
      'این endpoint برای دریافت پیشنهادات سریع جستجو استفاده می‌شود.',
      '',
      '**قوانین:**',
      '- حداقل ۲ کاراکتر برای شروع پیشنهاد نیاز است',
      '- حداکثر ۱۰ پیشنهاد برگردانده می‌شود',
      '- پیشنهادات از عنوان آگهی‌ها و دسته‌بندی‌ها استخراج می‌شوند',
      '- آگهی‌های ویژه و پربازدید اولویت بالاتری دارند',
    ].join('\n'),
  })
  async getSuggestions(@Query() query: SearchSuggestionQueryDto) {
    return this.listingsService.getSearchSuggestions(query);
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Get single listing (public): APPROVED + isActive + not past expiresAt (expiry days from env)',
    description:
      'Public: `GET /listings/:id`. Optional Bearer: includes `owner` and listing `contactPhone` when authenticated; otherwise both are omitted (only `ownerId` stays on the listing).',
  })
  async findOnePublic(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.listingsService.findOnePublic(id, { includeOwner: !!req.user?.id });
  }

  @Get(':id/related')
  @UseGuards(OptionalAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get related public listings by listing id',
    description:
      'Returns active/approved/non-expired listings ranked by similarity (category/type/location/price). Optional Bearer — same visibility rules as the public listings list.',
  })
  async relatedPublic(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListingsRelatedQueryDto,
  ) {
    return this.listingsService.findRelatedPublic(id, query, {
      viewerAuthenticated: !!req.user?.id,
    });
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      limits: { fileSize: LISTING_IMAGE_MAX_TOTAL_BYTES },
    }),
  )
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateListingDto })
  @ApiOperation({
    summary:
      'Edit listing (multipart like create). Images in `images` replace all previous images; omit files to remove all images. VIDEO is unchanged.',
  })
  async updateMyListing(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateListingDto,
    @UploadedFiles()
    images?: Array<{
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    }>,
  ) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    await this.listingsService.updateMyListing(ownerId, id, dto);

    if (!images?.length) {
      return this.listingsService.replaceListingImages(ownerId, id, []);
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

    return this.listingsService.replaceListingImages(ownerId, id, fileIds);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete current user listing' })
  async deleteMyListing(@Req() req: Request, @Param('id') id: string) {
    const ownerId = req.user?.id;
    if (!ownerId) {
      throw new UnauthorizedException();
    }
    await this.listingsService.deleteMyListing(ownerId, id);
    return { success: true };
  }
}
