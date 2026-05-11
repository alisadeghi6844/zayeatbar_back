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
exports.CreateListingDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const enums_1 = require("../../../common/enums");
const class_transformer_2 = require("class-transformer");
const listing_attribute_input_dto_1 = require("./listing-attribute-input.dto");
class CreateListingDto {
}
exports.CreateListingDto = CreateListingDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'خرید ضایعات آهن' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(180),
    __metadata("design:type", String)
], CreateListingDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.ListingType, example: enums_1.ListingType.BUY }),
    (0, class_validator_1.IsEnum)(enums_1.ListingType),
    __metadata("design:type", String)
], CreateListingDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateListingDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15.5 }),
    (0, class_transformer_1.Transform)(({ value }) => Number(value)),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsPositive)(),
    __metadata("design:type", Number)
], CreateListingDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: enums_1.ListingQuantityUnit,
        example: enums_1.ListingQuantityUnit.TON,
        description: 'TON=تن، KILOGRAM=کیلوگرم، NUMBER=عدد',
    }),
    (0, class_validator_1.IsEnum)(enums_1.ListingQuantityUnit),
    __metadata("design:type", String)
], CreateListingDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'تحویل در محل' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateListingDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
        description: 'Province id from location service',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateListingDto.prototype, "province", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
        description: 'City id from location service',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateListingDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.ListingPriceType, example: enums_1.ListingPriceType.NEGOTIABLE }),
    (0, class_validator_1.IsEnum)(enums_1.ListingPriceType),
    __metadata("design:type", String)
], CreateListingDto.prototype, "priceType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 8500000, nullable: true }),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === null || value === undefined || value === '')
            return null;
        return Number(value);
    }),
    (0, class_validator_1.ValidateIf)((o) => o.priceType === enums_1.ListingPriceType.FIXED || o.priceAmount !== undefined),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateListingDto.prototype, "priceAmount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: enums_1.ListingPriceUnit,
        example: enums_1.ListingPriceUnit.TOMAN_PER_KILOGRAM,
        nullable: true,
        description: 'When priceType is FIXED: must match `unit` — KILOGRAM → TOMAN_PER_KILOGRAM; TON → TOMAN_PER_TON | DOLLAR_PER_TON | EURO_PER_TON; NUMBER → TOMAN_PER_NUMBER | DOLLAR_PER_NUMBER | EURO_PER_NUMBER.',
    }),
    (0, class_validator_1.ValidateIf)((o) => o.priceType === enums_1.ListingPriceType.FIXED || o.priceUnit !== undefined),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(enums_1.ListingPriceUnit),
    __metadata("design:type", String)
], CreateListingDto.prototype, "priceUnit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'IRR', default: 'IRR' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(8),
    __metadata("design:type", String)
], CreateListingDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'When false, listing is hidden from public feeds (owner can toggle via update)',
        default: true,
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
], CreateListingDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [listing_attribute_input_dto_1.ListingAttributeInputDto],
        description: 'Listing dynamic attributes for the selected category',
    }),
    (0, class_transformer_1.Transform)(({ value }) => {
        const toDtoArray = (input) => (0, class_transformer_2.plainToInstance)(listing_attribute_input_dto_1.ListingAttributeInputDto, input);
        if (typeof value === 'string') {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? toDtoArray(parsed) : parsed;
            }
            catch {
                return value;
            }
        }
        if (Array.isArray(value)) {
            return toDtoArray(value);
        }
        return value;
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_2.Type)(() => listing_attribute_input_dto_1.ListingAttributeInputDto),
    __metadata("design:type", Array)
], CreateListingDto.prototype, "attributes", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: 'string',
        format: 'binary',
        isArray: true,
        description: 'Listing images (multipart/form-data). First file is primary image.',
    }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateListingDto.prototype, "images", void 0);
//# sourceMappingURL=create-listing.dto.js.map