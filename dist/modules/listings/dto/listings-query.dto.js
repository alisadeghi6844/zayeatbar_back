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
exports.ListingsQueryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const enums_1 = require("../../../common/enums");
const sort_query_dto_1 = require("../../../common/dto/sort-query.dto");
class ListingsQueryDto extends sort_query_dto_1.SortQueryDto {
    constructor() {
        super(...arguments);
        this.page = 1;
        this.limit = 10;
    }
}
exports.ListingsQueryDto = ListingsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.ListingType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingType),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: enums_1.ListingPriceType,
        description: 'Filter by price type (FIXED, NEGOTIABLE, BARTER).',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingPriceType),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "priceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.ListingStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingStatus),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'My listings only. true = منقضی‌شده (expiresAt گذشته). false = فعال: APPROVED + isActive=true + expiresAt در آینده. بدون پارامتر = همه.',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (value === true || value === 'true' || value === 1 || value === '1')
            return true;
        if (value === false || value === 'false' || value === 0 || value === '0')
            return false;
        return value;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ListingsQueryDto.prototype, "expired", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        format: 'uuid',
        description: 'Filter by category id (public list and my listings).',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        format: 'uuid',
        description: 'Public catalog: filter by listing owner user id (`users.id`). Shows only APPROVED, active, non-expired listings for that user.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "ownerId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
        description: 'City id from location service',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
        description: 'Province id from location service',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "province", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Substring search on listing title (case-insensitive). Public, my listings, admin.',
        example: 'آهن',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (typeof value === 'string') {
            const t = value.trim();
            return t.length ? t : undefined;
        }
        return undefined;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(180),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'جستجوی پیشرفته با رتبه‌بندی بر اساس تطابق (عنوان: ۵۰ امتیاز، توضیحات: ۳۰ امتیاز، دسته‌بندی: ۲۰ امتیاز)',
        example: 'خرید آهن',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (typeof value === 'string') {
            const t = value.trim();
            return t.length ? t : undefined;
        }
        return undefined;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'حداقل درصد تطابق برای نمایش نتایج (۳۰ تا ۱۰۰) - فقط با search استفاده می‌شود',
        default: 30,
        minimum: 30,
        maximum: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(30),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], ListingsQueryDto.prototype, "minMatchPercent", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: enums_1.ListingQuantityUnit,
        description: 'Public & admin: filter by quantity unit (TON, KILOGRAM, NUMBER).',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingQuantityUnit),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: enums_1.ListingPriceUnit,
        description: 'Public & admin: filter by price unit. Includes per-number units TOMAN_PER_NUMBER, DOLLAR_PER_NUMBER, EURO_PER_NUMBER when quantity unit is NUMBER.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingPriceUnit),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "priceUnit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'IRR',
        description: 'Public & admin: exact match on listing currency.',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (typeof value === 'string') {
            const t = value.trim();
            return t.length ? t : undefined;
        }
        return undefined;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(8),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Public & admin: only featured listings (isFeatured = true).',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (value === true || value === 'true' || value === 1 || value === '1')
            return true;
        if (value === false || value === 'false' || value === 0 || value === '0')
            return false;
        return value;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ListingsQueryDto.prototype, "isFeatured", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by homepage visibility flag (showOnHomePage).',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        if (value === true || value === 'true' || value === 1 || value === '1')
            return true;
        if (value === false || value === 'false' || value === 0 || value === '0')
            return false;
        return value;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ListingsQueryDto.prototype, "showOnHomePage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 1000000,
        description: 'Public & admin: minimum priceAmount (listings with a numeric price only; null amounts excluded).',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        const n = Number(value);
        return Number.isFinite(n) ? n : undefined;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ListingsQueryDto.prototype, "minPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 50000000,
        description: 'Public & admin: maximum priceAmount (listings with a numeric price only; null amounts excluded).',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null || value === '')
            return undefined;
        const n = Number(value);
        return Number.isFinite(n) ? n : undefined;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ListingsQueryDto.prototype, "maxPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '2026-04-01',
        description: 'Admin list: inclusive lower bound on listing createdAt (ISO date or datetime).',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "createdFrom", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '2026-04-17',
        description: 'Admin list: inclusive upper bound on listing createdAt (end of that calendar day if date-only).',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "createdTo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 1, default: 1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => Number(value)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], ListingsQueryDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 10, default: 10 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => Number(value)),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], ListingsQueryDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: enums_1.ListingSort,
        description: 'Legacy sort preset (used when sortBy is omitted): NEWEST (default), OLDEST, PRICE_DESC, PRICE_ASC. If sortBy is set, sortBy/sortOrder take precedence.',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingSort),
    __metadata("design:type", String)
], ListingsQueryDto.prototype, "sort", void 0);
//# sourceMappingURL=listings-query.dto.js.map