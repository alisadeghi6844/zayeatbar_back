import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { StoredFileResponseDto } from './dto';
import { FilesService } from './files.service';

@ApiTags('Files')
@Controller()
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('admin/files/upload')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @ApiOperation({ summary: '[Admin] Upload file and store metadata in DB' })
  @ApiCreatedResponse({ type: StoredFileResponseDto })
  async upload(
    @UploadedFile() file?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<StoredFileResponseDto> {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.filesService.saveUpload(file);
  }

  @Get('files/:id')
  @ApiOperation({ summary: '[Public] Get file metadata by id' })
  @ApiOkResponse({ type: StoredFileResponseDto })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StoredFileResponseDto> {
    return this.filesService.findOne(id);
  }
}
