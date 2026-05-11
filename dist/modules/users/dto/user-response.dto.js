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
exports.UserResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const business_category_dto_1 = require("./business-category.dto");
const enums_1 = require("../../../common/enums");
class MeSubscriptionCatalogItemDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeSubscriptionCatalogItemDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeSubscriptionCatalogItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.SubscriptionType }),
    __metadata("design:type", String)
], MeSubscriptionCatalogItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], MeSubscriptionCatalogItemDto.prototype, "durationDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeSubscriptionCatalogItemDto.prototype, "priceAmount", void 0);
class MeFeatureCatalogItemDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "featureCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "featureName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.FeatureValueType }),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "valueType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: ['BOOLEAN_FLAG', 'USAGE_COUNT', 'TIME_WINDOW'],
    }),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "activationMode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeFeatureCatalogItemDto.prototype, "priceAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Boolean)
], MeFeatureCatalogItemDto.prototype, "grantValueBoolean", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Number)
], MeFeatureCatalogItemDto.prototype, "grantCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Number)
], MeFeatureCatalogItemDto.prototype, "grantDurationDays", void 0);
class MeActiveSubscriptionItemDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.SubscriptionType }),
    __metadata("design:type", String)
], MeActiveSubscriptionItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], MeActiveSubscriptionItemDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], MeActiveSubscriptionItemDto.prototype, "endAt", void 0);
class MeActiveFeatureItemDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeActiveFeatureItemDto.prototype, "featureCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], MeActiveFeatureItemDto.prototype, "featureName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.FeatureValueType }),
    __metadata("design:type", String)
], MeActiveFeatureItemDto.prototype, "valueType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid', nullable: true }),
    __metadata("design:type", String)
], MeActiveFeatureItemDto.prototype, "listingId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Number)
], MeActiveFeatureItemDto.prototype, "remainingCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Date)
], MeActiveFeatureItemDto.prototype, "startAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ nullable: true }),
    __metadata("design:type", Date)
], MeActiveFeatureItemDto.prototype, "endAt", void 0);
class MeBillingContextDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ type: [MeSubscriptionCatalogItemDto] }),
    __metadata("design:type", Array)
], MeBillingContextDto.prototype, "subscriptionCatalog", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [MeFeatureCatalogItemDto] }),
    __metadata("design:type", Array)
], MeBillingContextDto.prototype, "featureCatalog", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [MeActiveSubscriptionItemDto] }),
    __metadata("design:type", Array)
], MeBillingContextDto.prototype, "activeSubscriptions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [MeActiveFeatureItemDto] }),
    __metadata("design:type", Array)
], MeBillingContextDto.prototype, "activeFeatures", void 0);
class UserResponseDto {
}
exports.UserResponseDto = UserResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'User unique identifier (UUID)',
        example: '550e8400-e29b-41d4-a716-446655440000',
        format: 'uuid',
    }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '+989123456789' }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "avatarPath", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Avatar public URL/path (alias of avatarPath)',
    }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "avatar", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "nationalCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "province", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        nullable: true,
        maxLength: 2000,
        description: 'معرفی/توضیح پروفایل؛ کاملاً اختیاری و برای ارتقا به LEVEL_2 احراز هویت الزام نیست',
    }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.UserType }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "userType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "companyName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "companyNationalId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserResponseDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.UserMarketSide, nullable: true }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "marketSide", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [business_category_dto_1.BusinessCategoryDto],
        description: 'Business category IDs',
    }),
    __metadata("design:type", Array)
], UserResponseDto.prototype, "businessCategoryIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], UserResponseDto.prototype, "isVerified", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], UserResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], UserResponseDto.prototype, "isBanned", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.UserVerificationLevel }),
    __metadata("design:type", String)
], UserResponseDto.prototype, "verificationLevel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], UserResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], UserResponseDto.prototype, "updatedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: MeBillingContextDto,
        description: 'Billing context for frontend: active catalogs + currently active user entitlements',
    }),
    __metadata("design:type", MeBillingContextDto)
], UserResponseDto.prototype, "billing", void 0);
//# sourceMappingURL=user-response.dto.js.map