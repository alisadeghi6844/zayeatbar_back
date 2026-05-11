"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecialBannersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const files_service_1 = require("../files/files.service");
const special_banner_constants_1 = require("./special-banner.constants");
const special_banner_entity_1 = require("./entities/special-banner.entity");
let SpecialBannersService = class SpecialBannersService {
    constructor(repo, filesService) {
        this.repo = repo;
        this.filesService = filesService;
    }
    addDays(date, days) {
        return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
    }
    async assertCanActivateNow() {
        const now = new Date();
        const activeCount = await this.repo
            .createQueryBuilder('b')
            .where('b.status = :status', { status: special_banner_entity_1.SpecialBannerStatus.APPROVED })
            .andWhere('b.isActive = :active', { active: true })
            .andWhere('b.startAt <= :now', { now })
            .andWhere('b.endAt > :now', { now })
            .getCount();
        if (activeCount >= special_banner_constants_1.SPECIAL_BANNER_MAX_ACTIVE) {
            throw new common_1.ForbiddenException(`Maximum ${special_banner_constants_1.SPECIAL_BANNER_MAX_ACTIVE} active banners allowed`);
        }
    }
    async createRequest(userId, dto, image) {
        if (!image?.buffer) {
            throw new common_1.BadRequestException('Image file is required');
        }
        if (!image.mimetype?.startsWith('image/')) {
            throw new common_1.BadRequestException('Only image files are allowed');
        }
        const stored = await this.filesService.saveUpload(image, special_banner_constants_1.SPECIAL_BANNER_BUCKET);
        const row = this.repo.create({
            userId,
            title: dto.title.trim(),
            description: dto.description.trim(),
            imageFileId: stored.id,
            status: special_banner_entity_1.SpecialBannerStatus.PENDING,
            rejectReason: null,
            startAt: null,
            endAt: null,
            isActive: false,
        });
        return this.repo.save(row);
    }
    async findMyRequests(userId) {
        return this.repo.find({
            where: { userId },
            order: { createdAt: 'DESC', id: 'ASC' },
            relations: { imageFile: true },
        });
    }
    async getActivePublic() {
        const now = new Date();
        return this.repo
            .createQueryBuilder('b')
            .leftJoinAndSelect('b.imageFile', 'imageFile')
            .where('b.status = :status', { status: special_banner_entity_1.SpecialBannerStatus.APPROVED })
            .andWhere('b.isActive = :active', { active: true })
            .andWhere('b.startAt <= :now', { now })
            .andWhere('b.endAt > :now', { now })
            .orderBy('b.createdAt', 'DESC')
            .limit(special_banner_constants_1.SPECIAL_BANNER_MAX_ACTIVE)
            .getMany();
    }
    async adminList(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const qb = this.repo
            .createQueryBuilder('b')
            .leftJoinAndSelect('b.imageFile', 'imageFile')
            .orderBy('b.createdAt', 'DESC')
            .addOrderBy('b.id', 'ASC')
            .skip((page - 1) * limit)
            .take(limit);
        if (query.status) {
            qb.andWhere('b.status = :status', { status: query.status });
        }
        if (typeof query.isActive === 'boolean') {
            qb.andWhere('b.isActive = :active', { active: query.isActive });
        }
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit) || 1;
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    async adminFindOne(id) {
        const row = await this.repo.findOne({
            where: { id },
            relations: { imageFile: true },
        });
        if (!row) {
            throw new common_1.NotFoundException('Special banner not found');
        }
        return row;
    }
    async adminApprove(id) {
        const row = await this.adminFindOne(id);
        if (row.status === special_banner_entity_1.SpecialBannerStatus.APPROVED && row.isActive) {
            return row;
        }
        await this.assertCanActivateNow();
        const now = new Date();
        row.status = special_banner_entity_1.SpecialBannerStatus.APPROVED;
        row.rejectReason = null;
        row.isActive = true;
        row.startAt = now;
        row.endAt = this.addDays(now, special_banner_constants_1.SPECIAL_BANNER_ACTIVE_DAYS);
        await this.repo.save(row);
        return this.adminFindOne(id);
    }
    async adminReject(id, dto) {
        const row = await this.adminFindOne(id);
        row.status = special_banner_entity_1.SpecialBannerStatus.REJECTED;
        row.rejectReason = dto.reason.trim();
        row.isActive = false;
        row.startAt = null;
        row.endAt = null;
        await this.repo.save(row);
        return this.adminFindOne(id);
    }
    async adminUpdate(id, dto) {
        const row = await this.adminFindOne(id);
        if (dto.title !== undefined)
            row.title = dto.title.trim();
        if (dto.description !== undefined)
            row.description = dto.description.trim();
        await this.repo.save(row);
        return this.adminFindOne(id);
    }
    async adminUpdateExpiration(id, dto) {
        const row = await this.adminFindOne(id);
        if (row.status !== special_banner_entity_1.SpecialBannerStatus.APPROVED || !row.startAt) {
            throw new common_1.BadRequestException('Banner must be approved with a startAt to update expiration');
        }
        const newEndAt = new Date(dto.endAt);
        if (!(row.startAt < newEndAt)) {
            throw new common_1.BadRequestException('endAt must be after startAt');
        }
        const maxEnd = this.addDays(row.startAt, special_banner_constants_1.SPECIAL_BANNER_ACTIVE_DAYS);
        if (newEndAt.getTime() > maxEnd.getTime()) {
            throw new common_1.BadRequestException(`endAt cannot be more than ${special_banner_constants_1.SPECIAL_BANNER_ACTIVE_DAYS} days after startAt`);
        }
        row.endAt = newEndAt;
        await this.repo.save(row);
        return this.adminFindOne(id);
    }
    async adminReactivate(id) {
        const row = await this.adminFindOne(id);
        if (row.status !== special_banner_entity_1.SpecialBannerStatus.APPROVED) {
            throw new common_1.BadRequestException('Only approved banners can be reactivated');
        }
        await this.assertCanActivateNow();
        const now = new Date();
        row.isActive = true;
        row.startAt = now;
        row.endAt = this.addDays(now, special_banner_constants_1.SPECIAL_BANNER_ACTIVE_DAYS);
        await this.repo.save(row);
        return this.adminFindOne(id);
    }
};
exports.SpecialBannersService = SpecialBannersService;
exports.SpecialBannersService = SpecialBannersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(special_banner_entity_1.SpecialBanner)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        files_service_1.FilesService])
], SpecialBannersService);
//# sourceMappingURL=special-banners.service.js.map