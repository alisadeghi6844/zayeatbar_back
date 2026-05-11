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
exports.DiscountCode = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../../common/enums");
let DiscountCode = class DiscountCode extends uuid_base_entity_1.UuidBaseEntity {
};
exports.DiscountCode = DiscountCode;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, unique: true }),
    __metadata("design:type", String)
], DiscountCode.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], DiscountCode.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.DiscountType }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.DiscountType,
        enumName: 'billing_discount_type_enum',
    }),
    __metadata("design:type", String)
], DiscountCode.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'PERCENT uses 1-100, FIXED uses smallest currency unit',
    }),
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.DiscountTarget }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.DiscountTarget,
        enumName: 'billing_discount_target_enum',
    }),
    __metadata("design:type", String)
], DiscountCode.prototype, "target", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], DiscountCode.prototype, "startsAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], DiscountCode.prototype, "endsAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "maxTotalUses", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], DiscountCode.prototype, "maxUsesPerUser", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], DiscountCode.prototype, "isActive", void 0);
exports.DiscountCode = DiscountCode = __decorate([
    (0, typeorm_1.Entity)('discount_codes'),
    (0, typeorm_1.Index)('IDX_discount_codes_target_active', ['target', 'isActive'])
], DiscountCode);
//# sourceMappingURL=discount-code.entity.js.map