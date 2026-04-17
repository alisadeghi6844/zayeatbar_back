import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { createReadStream, existsSync } from 'fs';
import { resolve, relative, isAbsolute } from 'path';
import type { Response } from 'express';
import { SkipStandardResponse } from '../../common';

@ApiTags('Account')
@Controller('account')
export class AccountController {
  @Get('files/download')
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Download file by project path' })
  @ApiQuery({
    name: 'path',
    required: true,
    description: 'File path like /uploads/avatars/file.jpg',
  })
  async downloadFile(
    @Query('path') filePath: string,
    @Res() res: Response,
  ): Promise<void> {
    if (!filePath?.trim()) {
      throw new BadRequestException('path is required');
    }

    if (!filePath.startsWith('/uploads/')) {
      throw new BadRequestException('Only /uploads paths are allowed');
    }

    const normalizedRelativePath = filePath.replace(/^\/+/, '');
    if (isAbsolute(normalizedRelativePath)) {
      throw new BadRequestException('Invalid file path');
    }

    const uploadsRoot = resolve(process.cwd(), 'uploads');
    const absolutePath = resolve(process.cwd(), normalizedRelativePath);
    const rel = relative(uploadsRoot, absolutePath);
    if (rel.startsWith('..') || rel.includes('..\\') || rel.includes('../')) {
      throw new BadRequestException('Invalid file path');
    }

    if (!existsSync(absolutePath)) {
      throw new BadRequestException('File not found');
    }

    res.setHeader('Content-Disposition', `attachment; filename="${absolutePath.split(/[\\/]/).pop()}"`);
    createReadStream(absolutePath).pipe(res);
  }
}
