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
exports.UserPublicResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const business_category_dto_1 = require("./business-category.dto");
const enums_1 = require("../../../common/enums");
class UserPublicResponseDto {
}
exports.UserPublicResponseDto = UserPublicResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'User unique identifier (UUID)',
        example: '550e8400-e29b-41d4-a716-446655440000',
        format: 'uuid',
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'User phone number. Returned only for authenticated requests',
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "avatarPath", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Avatar public URL/path',
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "avatar", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Stored province value (typically location province id UUID from GET /provinces)',
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "province", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Stored city value (typically location city id UUID from GET /cities)',
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Persian province name (resolved from province id when applicable)' }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "provinceName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Persian city name (resolved from city id when applicable)' }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "cityName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        nullable: true,
        description: 'معرفی/توضیح عمومی پروفایل؛ اختیاری؛ برای رسیدن به LEVEL_2 احراز هویت لازم نیست',
        maxLength: 2000,
    }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.UserType }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "userType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "companyName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.UserMarketSide, nullable: true }),
    __metadata("design:type", String)
], UserPublicResponseDto.prototype, "marketSide", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [business_category_dto_1.BusinessCategoryDto],
        description: 'زمینه‌های فعالیت (دستهٔ والد کسب‌وکار)؛ هر آیتم شامل `id` و `name` پس از resolve در سرور است',
    }),
    __metadata("design:type", Array)
], UserPublicResponseDto.prototype, "businessCategoryIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], UserPublicResponseDto.prototype, "isVerified", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], UserPublicResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=user-public-response.dto.js.map