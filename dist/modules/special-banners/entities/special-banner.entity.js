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
exports.SpecialBanner = exports.SpecialBannerStatus = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const stored_file_entity_1 = require("../../files/entities/stored-file.entity");
var SpecialBannerStatus;
(function (SpecialBannerStatus) {
    SpecialBannerStatus["PENDING"] = "PENDING";
    SpecialBannerStatus["APPROVED"] = "APPROVED";
    SpecialBannerStatus["REJECTED"] = "REJECTED";
})(SpecialBannerStatus || (exports.SpecialBannerStatus = SpecialBannerStatus = {}));
let SpecialBanner = class SpecialBanner extends uuid_base_entity_1.UuidBaseEntity {
};
exports.SpecialBanner = SpecialBanner;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], SpecialBanner.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 2000 }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "imageFileId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => stored_file_entity_1.StoredFile, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'imageFileId' }),
    __metadata("design:type", stored_file_entity_1.StoredFile)
], SpecialBanner.prototype, "imageFile", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: SpecialBannerStatus }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: SpecialBannerStatus,
        enumName: 'special_banner_status_enum',
        default: SpecialBannerStatus.PENDING,
    }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, nullable: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 2000, nullable: true }),
    __metadata("design:type", String)
], SpecialBanner.prototype, "rejectReason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, nullable: true }),
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], SpecialBanner.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, nullable: true }),
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], SpecialBanner.prototype, "endAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], SpecialBanner.prototype, "isActive", void 0);
exports.SpecialBanner = SpecialBanner = __decorate([
    (0, typeorm_1.Entity)('special_banners'),
    (0, typeorm_1.Index)('IDX_special_banners_status_active_window', [
        'status',
        'isActive',
        'startAt',
        'endAt',
    ])
], SpecialBanner);
//# sourceMappingURL=special-banner.entity.js.map