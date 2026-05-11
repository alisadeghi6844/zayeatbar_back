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
exports.FreeAccessService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const global_free_access_window_entity_1 = require("./entities/global-free-access-window.entity");
let FreeAccessService = class FreeAccessService {
    constructor(repo) {
        this.repo = repo;
    }
    parseDate(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid date value');
        }
        return date;
    }
    async createGlobalWindow(dto) {
        const startsAt = this.parseDate(dto.startsAt);
        const endsAt = this.parseDate(dto.endsAt);
        if (startsAt >= endsAt) {
            throw new common_1.BadRequestException('startsAt must be before endsAt');
        }
        const row = this.repo.create({
            startsAt,
            endsAt,
            isActive: dto.isActive ?? true,
            note: dto.note?.trim() || null,
            appliesToSubscriptions: dto.appliesToSubscriptions ?? true,
            appliesToFeatures: dto.appliesToFeatures ?? true,
        });
        return this.repo.save(row);
    }
    listGlobalWindows() {
        return this.repo.find({
            order: { createdAt: 'DESC' },
            take: 200,
        });
    }
    async updateGlobalWindow(id, dto) {
        const row = await this.repo.findOne({ where: { id } });
        if (!row)
            throw new common_1.NotFoundException('Global free access window not found');
        const startsAt = dto.startsAt !== undefined ? this.parseDate(dto.startsAt) : row.startsAt;
        const endsAt = dto.endsAt !== undefined ? this.parseDate(dto.endsAt) : row.endsAt;
        if (startsAt >= endsAt) {
            throw new common_1.BadRequestException('startsAt must be before endsAt');
        }
        row.startsAt = startsAt;
        row.endsAt = endsAt;
        row.isActive = dto.isActive ?? row.isActive;
        row.appliesToSubscriptions =
            dto.appliesToSubscriptions ?? row.appliesToSubscriptions;
        row.appliesToFeatures = dto.appliesToFeatures ?? row.appliesToFeatures;
        row.note = dto.note !== undefined ? dto.note.trim() || null : row.note;
        return this.repo.save(row);
    }
    async isGlobalFreeForSubscriptions(now = new Date()) {
        const cnt = await this.repo
            .createQueryBuilder('w')
            .where('w.isActive = true')
            .andWhere('w.appliesToSubscriptions = true')
            .andWhere('w.startsAt <= :now', { now })
            .andWhere('w.endsAt > :now', { now })
            .getCount();
        return cnt > 0;
    }
    async isGlobalFreeForFeatures(now = new Date()) {
        const cnt = await this.repo
            .createQueryBuilder('w')
            .where('w.isActive = true')
            .andWhere('w.appliesToFeatures = true')
            .andWhere('w.startsAt <= :now', { now })
            .andWhere('w.endsAt > :now', { now })
            .getCount();
        return cnt > 0;
    }
};
exports.FreeAccessService = FreeAccessService;
exports.FreeAccessService = FreeAccessService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(global_free_access_window_entity_1.GlobalFreeAccessWindow)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FreeAccessService);
//# sourceMappingURL=free-access.service.js.map