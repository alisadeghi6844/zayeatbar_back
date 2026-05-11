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
exports.UserDiscountCode = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../../common/entities/uuid-base.entity");
const user_entity_1 = require("../../../users/entities/user.entity");
const discount_code_entity_1 = require("./discount-code.entity");
let UserDiscountCode = class UserDiscountCode extends uuid_base_entity_1.UuidBaseEntity {
};
exports.UserDiscountCode = UserDiscountCode;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], UserDiscountCode.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], UserDiscountCode.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], UserDiscountCode.prototype, "discountCodeId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => discount_code_entity_1.DiscountCode, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'discountCodeId' }),
    __metadata("design:type", discount_code_entity_1.DiscountCode)
], UserDiscountCode.prototype, "discountCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], UserDiscountCode.prototype, "assignedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], UserDiscountCode.prototype, "useCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], UserDiscountCode.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], UserDiscountCode.prototype, "note", void 0);
exports.UserDiscountCode = UserDiscountCode = __decorate([
    (0, typeorm_1.Entity)('user_discount_codes'),
    (0, typeorm_1.Index)('IDX_user_discount_codes_user_discount', ['userId', 'discountCodeId'])
], UserDiscountCode);
//# sourceMappingURL=user-discount-code.entity.js.map