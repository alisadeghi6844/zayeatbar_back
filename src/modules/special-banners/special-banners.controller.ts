import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Req,
  Body,
  UnauthorizedException,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../../common/guards/auth.guard';
import { SpecialBannersService } from './special-banners.service';
import { CreateSpecialBannerRequestDto, SpecialBannerResponseDto } from './dto';
import { SpecialBanner } from './entities/special-banner.entity';
import { StoredFileResponseDto } from '../files/dto/stored-file-response.dto';
import { StoredFile } from '../files/entities/stored-file.entity';

@ApiTags('special-banners')
@Controller('special-banners')
export class SpecialBannersController {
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

  @Get('active')
  @ApiOperation({ summary: '[Public] Active special banners for homepage' })
  async activePublic(): Promise<SpecialBannerResponseDto[]> {
    const rows = await this.service.getActivePublic();
    return rows.map((r) => this.toResponse(r));
  }

  @Get('my')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Auth] List my special banner requests' })
  async my(@Req() req: Request): Promise<SpecialBannerResponseDto[]> {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    const rows = await this.service.findMyRequests(userId);
    return rows.map((r) => this.toResponse(r));
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', maxLength: 120 },
        description: { type: 'string', maxLength: 2000 },
        image: { type: 'string', format: 'binary' },
      },
      required: ['title', 'description', 'image'],
    },
  })
  @ApiOperation({ summary: '[Auth] Create special banner request (goes to admin approval)' })
  async create(
    @Req() req: Request,
    @Body() dto: CreateSpecialBannerRequestDto,
    @UploadedFile()
    image?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<SpecialBannerResponseDto> {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    if (!image?.buffer) {
      throw new BadRequestException('Image file is required');
    }
    const row = await this.service.createRequest(userId, dto, image);
    const full = await this.service.adminFindOne(row.id); // loads image relation
    return this.toResponse(full);
  }
}

