import { Repository, FindOptionsWhere } from 'typeorm';
import { BaseEntity } from '../entities/base.entity';
import { PaginationDto } from '../dto/pagination.dto';
import { IPaginationResult } from '../interfaces/pagination-result.interface';
export declare abstract class BaseService<T extends BaseEntity> {
    protected readonly repository: Repository<T>;
    constructor(repository: Repository<T>);
    create(createDto: Partial<T>): Promise<T>;
    findAll(paginationDto: PaginationDto): Promise<IPaginationResult<T>>;
    findOne(id: number): Promise<T | null>;
    update(id: number, updateDto: Partial<T>): Promise<T | null>;
    remove(id: number): Promise<void>;
    findBy(where: FindOptionsWhere<T>): Promise<T[]>;
    findOneBy(where: FindOptionsWhere<T>): Promise<T | null>;
}
