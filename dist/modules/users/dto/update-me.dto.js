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
exports.UpdateMeDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const enums_1 = require("../../../common/enums");
class UpdateMeDto {
}
exports.UpdateMeDto = UpdateMeDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'علی' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'محمدی' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '8d2a8a40-f216-d674-6a06-4b1ee6d7881a',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "province", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'e246c00b-f167-8e1a-3937-04d618dbae30',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '0012345678' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{10}$/),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "nationalCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.UserType, default: enums_1.UserType.INDIVIDUAL }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.UserType),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "userType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'شرکت نمونه' }),
    (0, class_validator_1.ValidateIf)((o) => o.userType === enums_1.UserType.COMPANY),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 200),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "companyName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '14001234567' }),
    (0, class_validator_1.ValidateIf)((o) => o.userType === enums_1.UserType.COMPANY),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "companyNationalId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'مدیر' }),
    (0, class_validator_1.ValidateIf)((o) => o.userType === enums_1.UserType.COMPANY),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: enums_1.UserMarketSide }),
    (0, class_validator_1.ValidateIf)((o) => o.marketSide !== undefined),
    (0, class_validator_1.IsEnum)(enums_1.UserMarketSide),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "marketSide", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        nullable: true,
        description: 'توضیح / معرفی کوتاه پروفایل؛ کاملاً اختیاری و برای رسیدن به LEVEL_2 احراز هویت الزامی نیست. با `null` یا رشته خالی می‌توان پاک کرد.',
        maxLength: 2000,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === null || value === undefined)
            return value;
        if (typeof value === 'string') {
            const t = value.trim();
            return t.length === 0 ? '' : value;
        }
        return value;
    }),
    (0, class_validator_1.ValidateIf)((_object, v) => v !== null && v !== undefined && v !== ''),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(2000),
    __metadata("design:type", String)
], UpdateMeDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: 'array',
        items: { type: 'string', format: 'uuid' },
        description: 'Business category IDs - required if marketSide is SELLER or BOTH',
        example: ['550e8400-e29b-41d4-a716-446655440000'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.IsUUID)('4', { each: true }),
    __metadata("design:type", Array)
], UpdateMeDto.prototype, "businessCategoryIds", void 0);
//# sourceMappingURL=update-me.dto.js.map