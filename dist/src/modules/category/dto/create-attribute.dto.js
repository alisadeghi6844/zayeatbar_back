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
exports.CreateAttributeDto = exports.CreateAttributeOptionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const enums_1 = require("../../../common/enums");
class CreateAttributeOptionDto {
    label;
    value;
}
exports.CreateAttributeOptionDto = CreateAttributeOptionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '8GB' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 200),
    __metadata("design:type", String)
], CreateAttributeOptionDto.prototype, "label", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '8gb' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 200),
    __metadata("design:type", String)
], CreateAttributeOptionDto.prototype, "value", void 0);
class CreateAttributeDto {
    name;
    key;
    type;
    isRequired;
    isFilterable;
    order;
    options;
}
exports.CreateAttributeDto = CreateAttributeDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'RAM' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], CreateAttributeDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ram', description: 'Unique key per category (snake_case)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[a-z][a-z0-9_]*$/, { message: 'key must be snake_case' }),
    (0, class_validator_1.Length)(1, 100),
    __metadata("design:type", String)
], CreateAttributeDto.prototype, "key", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.AttributeType }),
    (0, class_validator_1.IsEnum)(enums_1.AttributeType),
    __metadata("design:type", String)
], CreateAttributeDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateAttributeDto.prototype, "isRequired", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateAttributeDto.prototype, "isFilterable", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateAttributeDto.prototype, "order", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [CreateAttributeOptionDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CreateAttributeOptionDto),
    __metadata("design:type", Array)
], CreateAttributeDto.prototype, "options", void 0);
//# sourceMappingURL=create-attribute.dto.js.map