import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { User } from './entities/user.entity';
import { StoredFile } from '../files/entities';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { IPaginationResult } from '../../common/interfaces/pagination-result.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(StoredFile)
    private readonly storedFileRepository: Repository<StoredFile>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.userRepository.findOne({
      where: { phone: createUserDto.phone },
    });
    if (existing) {
      throw new ConflictException('User with this phone already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const { password, ...rest } = createUserDto;
    void password;
    const user = this.userRepository.create({
      ...rest,
      password: hashedPassword,
    });
    return this.userRepository.save(user);
  }

  async findAll(
    paginationDto: PaginationDto,
    search?: string,
    userType?: string,
  ): Promise<IPaginationResult<User>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.userRepository.createQueryBuilder('user');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term)',
        { term },
      );
    }

    if (userType?.trim()) {
      qb.andWhere('user.userType = :userType', { userType: userType.trim() });
    }

    qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByPhone(phone: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findMe(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['avatarFile'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.withAvatarPath(user);
  }

  async updateMyAvatar(
    userId: string,
    file: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const uploadsRoot = join(process.cwd(), 'uploads', 'avatars');
    await mkdir(uploadsRoot, { recursive: true });
    const fileName = `${Date.now()}-${randomUUID()}${extname(file.originalname)}`;
    const diskPath = join(uploadsRoot, fileName);
    await writeFile(diskPath, file.buffer);

    const savedFile = await this.storedFileRepository.save(
      this.storedFileRepository.create({
        originalName: file.originalname,
        fileName,
        mimeType: file.mimetype,
        size: file.size,
        diskPath,
        publicPath: `/uploads/avatars/${fileName}`,
        bucket: 'avatars',
      }),
    );

    await this.userRepository.update(userId, { avatarFileId: savedFile.id });
    return this.findMe(userId);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.findOne(id);

    if (updateUserDto.phone) {
      const existing = await this.userRepository.findOne({
        where: { phone: updateUserDto.phone },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('User with this phone already exists');
      }
    }

    await this.userRepository.update(id, updateUserDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.userRepository.delete(id);
  }

  private withAvatarPath(user: User): User {
    return {
      ...user,
      avatarPath: user.avatarFile?.publicPath ?? undefined,
    } as User;
  }
}
