import { Repository, FindOptionsWhere } from 'typeorm';
import { BaseEntity } from '../entities/base.entity';
import { PaginationDto } from '../dto/pagination.dto';
import { IPaginationResult } from '../interfaces/pagination-result.interface';

export abstract class BaseService<T extends BaseEntity> {
  constructor(protected readonly repository: Repository<T>) {}

  async create(createDto: Partial<T>): Promise<T> {
    const entity = this.repository.create(createDto as any);
    const savedEntity = await this.repository.save(entity);
    return Array.isArray(savedEntity) ? savedEntity[0] : savedEntity;
  }

  async findAll(paginationDto: PaginationDto): Promise<IPaginationResult<T>> {
    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      skip,
      take: limit,
      order: { id: 'DESC' } as any,
    });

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

  async findOne(id: number): Promise<T | null> {
    return await this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
  }

  async update(id: number, updateDto: Partial<T>): Promise<T | null> {
    await this.repository.update(id, updateDto as any);
    return await this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }

  async findBy(where: FindOptionsWhere<T>): Promise<T[]> {
    return await this.repository.find({ where });
  }

  async findOneBy(where: FindOptionsWhere<T>): Promise<T | null> {
    return await this.repository.findOne({ where });
  }
}
