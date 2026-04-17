"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseService = void 0;
class BaseService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async create(createDto) {
        const entity = this.repository.create(createDto);
        const savedEntity = await this.repository.save(entity);
        return Array.isArray(savedEntity) ? savedEntity[0] : savedEntity;
    }
    async findAll(paginationDto) {
        const page = paginationDto.page ?? 1;
        const limit = paginationDto.limit ?? 10;
        const skip = (page - 1) * limit;
        const [data, total] = await this.repository.findAndCount({
            skip,
            take: limit,
            order: { id: 'DESC' },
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
    async findOne(id) {
        return await this.repository.findOne({
            where: { id },
        });
    }
    async update(id, updateDto) {
        await this.repository.update(id, updateDto);
        return await this.findOne(id);
    }
    async remove(id) {
        await this.repository.delete(id);
    }
    async findBy(where) {
        return await this.repository.find({ where });
    }
    async findOneBy(where) {
        return await this.repository.findOne({ where });
    }
}
exports.BaseService = BaseService;
//# sourceMappingURL=base.service.js.map