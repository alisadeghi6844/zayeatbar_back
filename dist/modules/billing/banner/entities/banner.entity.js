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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Banner = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const uuid_base_entity_1 = require("../../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../../common/enums");
const user_entity_1 = require("../../../users/entities/user.entity");
let Banner = class Banner extends uuid_base_entity_1.UuidBaseEntity {
};
exports.Banner = Banner;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], Banner.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], Banner.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 512 }),
    __metadata("design:type", String)
], Banner.prototype, "image", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 1024 }),
    __metadata("design:type", String)
], Banner.prototype, "link", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.BannerPosition }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.BannerPosition,
        enumName: 'billing_banner_position_enum',
    }),
    __metadata("design:type", String)
], Banner.prototype, "position", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    __metadata("design:type", Date)
], Banner.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    __metadata("design:type", Date)
], Banner.prototype, "endAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Banner.prototype, "isActive", void 0);
exports.Banner = Banner = __decorate([
    (0, typeorm_1.Entity)('banners'),
    (0, typeorm_1.Index)('IDX_banners_position_active_window', [
        'position',
        'isActive',
        'startAt',
        'endAt',
    ])
], Banner);
//# sourceMappingURL=banner.entity.js.map