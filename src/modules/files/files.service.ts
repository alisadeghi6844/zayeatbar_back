import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { StoredFile } from './entities';

type UploadLike = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(StoredFile)
    private readonly storedFileRepository: Repository<StoredFile>,
  ) {}

  async saveUpload(file: UploadLike, bucket = 'general'): Promise<StoredFile> {
    const uploadsRoot = join(process.cwd(), 'uploads', bucket);
    await mkdir(uploadsRoot, { recursive: true });

    const fileName = `${Date.now()}-${randomUUID()}${extname(file.originalname)}`;
    const diskPath = join(uploadsRoot, fileName);
    await writeFile(diskPath, file.buffer);

    const entity = this.storedFileRepository.create({
      originalName: file.originalname,
      fileName,
      mimeType: file.mimetype,
      size: file.size,
      diskPath,
      publicPath: `/uploads/${bucket}/${fileName}`,
      bucket,
    });
    return this.storedFileRepository.save(entity);
  }

  async findOne(id: string): Promise<StoredFile> {
    const row = await this.storedFileRepository.findOne({ where: { id } });
    if (!row) {
      throw new NotFoundException('File not found');
    }
    return row;
  }
}
