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
exports.GetPricesDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class GetPricesDto {
}
exports.GetPricesDto = GetPricesDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search by product name (case-insensitive regex on upstream service).',
        example: 'میلگرد',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPricesDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Direct product category ObjectId filter.',
        example: '6952cf56b3aec6535dc0fe9a',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPricesDto.prototype, "category_id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Lower bound for price record createdAt (ISO date).',
        example: '2025-01-01T00:00:00.000Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPricesDto.prototype, "from_date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Upper bound for price record createdAt (ISO date).',
        example: '2025-12-31T23:59:59.999Z',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPricesDto.prototype, "to_date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Minimum price (preferred over price_from when both exist).',
        example: 20000,
    }),
    (0, class_transformer_1.Transform)(({ value }) => (value === undefined || value === '' ? undefined : Number(value))),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetPricesDto.prototype, "min_price", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Maximum price (preferred over price_to when both exist).',
        example: 35000,
    }),
    (0, class_transformer_1.Transform)(({ value }) => (value === undefined || value === '' ? undefined : Number(value))),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetPricesDto.prototype, "max_price", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Alias for min_price.',
        example: 15000,
    }),
    (0, class_transformer_1.Transform)(({ value }) => (value === undefined || value === '' ? undefined : Number(value))),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetPricesDto.prototype, "price_from", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Alias for max_price.',
        example: 30000,
    }),
    (0, class_transformer_1.Transform)(({ value }) => (value === undefined || value === '' ? undefined : Number(value))),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], GetPricesDto.prototype, "price_to", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Price filter mode.',
        enum: ['any', 'wholesale', 'retail'],
        default: 'any',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['any', 'wholesale', 'retail']),
    __metadata("design:type", String)
], GetPricesDto.prototype, "price_type", void 0);
//# sourceMappingURL=get-prices.dto.js.map