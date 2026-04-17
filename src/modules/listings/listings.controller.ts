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
import { AuthGuard } from '../../common/guards/auth.guard';
import { ListingsService } from './listings.service';
import { CreateListingDto, ListingsQueryDto, UpdateListingDto } from './dto';
import { FilesService } from '../files/files.service';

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
      limits: { fileSize: 2 * 1024 * 1024 },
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
  @ApiOperation({ summary: 'Get current user listings (includes reject reason)' })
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
  @ApiOperation({ summary: 'Get all approved listings for public/client side' })
  async findAll(@Query() query: ListingsQueryDto) {
    return this.listingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get single listing (public): APPROVED + isActive + not past expiresAt (7 days from approval)',
  })
  async findOnePublic(@Param('id', ParseUUIDPipe) id: string) {
    return this.listingsService.findOnePublic(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      limits: { fileSize: 2 * 1024 * 1024 },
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
