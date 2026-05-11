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
exports.FeaturePlan = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../../common/enums");
const feature_entity_1 = require("./feature.entity");
let FeaturePlan = class FeaturePlan extends uuid_base_entity_1.UuidBaseEntity {
};
exports.FeaturePlan = FeaturePlan;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, unique: true }),
    __metadata("design:type", String)
], FeaturePlan.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], FeaturePlan.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], FeaturePlan.prototype, "featureId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => feature_entity_1.Feature, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'featureId' }),
    __metadata("design:type", feature_entity_1.Feature)
], FeaturePlan.prototype, "feature", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.FeatureValueType }),
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.FeatureValueType,
        enumName: 'billing_feature_value_type_enum',
    }),
    __metadata("design:type", String)
], FeaturePlan.prototype, "valueType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'boolean', nullable: true }),
    __metadata("design:type", Boolean)
], FeaturePlan.prototype, "grantValueBoolean", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], FeaturePlan.prototype, "grantCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    (0, typeorm_1.Column)({ type: 'int', nullable: true }),
    __metadata("design:type", Number)
], FeaturePlan.prototype, "grantDurationDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Price in smallest currency unit (string for bigint safety)',
    }),
    (0, typeorm_1.Column)({ type: 'bigint' }),
    __metadata("design:type", String)
], FeaturePlan.prototype, "priceAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], FeaturePlan.prototype, "isActive", void 0);
exports.FeaturePlan = FeaturePlan = __decorate([
    (0, typeorm_1.Entity)('feature_plans'),
    (0, typeorm_1.Index)('IDX_feature_plans_feature_active', ['featureId', 'isActive'])
], FeaturePlan);
//# sourceMappingURL=feature-plan.entity.js.map