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
exports.SubscriptionPlan = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../../common/enums");
let SubscriptionPlan = class SubscriptionPlan extends uuid_base_entity_1.UuidBaseEntity {
};
exports.SubscriptionPlan = SubscriptionPlan;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, unique: true }),
    __metadata("design:type", String)
], SubscriptionPlan.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], SubscriptionPlan.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.SubscriptionType }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.SubscriptionType,
        enumName: 'billing_subscription_type_enum',
    }),
    __metadata("design:type", String)
], SubscriptionPlan.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], SubscriptionPlan.prototype, "durationDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Price in smallest currency unit (string for bigint safety)',
    }),
    (0, typeorm_1.Column)({ type: 'bigint' }),
    __metadata("design:type", String)
], SubscriptionPlan.prototype, "priceAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], SubscriptionPlan.prototype, "isActive", void 0);
exports.SubscriptionPlan = SubscriptionPlan = __decorate([
    (0, typeorm_1.Entity)('subscription_plans'),
    (0, typeorm_1.Index)('IDX_subscription_plans_type_active', ['type', 'isActive'])
], SubscriptionPlan);
//# sourceMappingURL=subscription-plan.entity.js.map