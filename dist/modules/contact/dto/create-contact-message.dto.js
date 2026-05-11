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
exports.CreateContactMessageDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const is_iranian_mobile_validator_1 = require("../../../common/validations/is-iranian-mobile.validator");
const trimToUndefined = ({ value }) => {
    if (value === undefined || value === null)
        return undefined;
    const trimmed = String(value).trim();
    return trimmed.length ? trimmed : undefined;
};
class CreateContactMessageDto {
}
exports.CreateContactMessageDto = CreateContactMessageDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'علی' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'محمدی' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '09123456789' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, is_iranian_mobile_validator_1.IsIranianMobile)(),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ali@example.com' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'پیشنهاد همکاری' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(180),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "subject", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'لطفا برای همکاری سازمانی با من تماس بگیرید.' }),
    (0, class_transformer_1.Transform)(trimToUndefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(3000),
    __metadata("design:type", String)
], CreateContactMessageDto.prototype, "message", void 0);
//# sourceMappingURL=create-contact-message.dto.js.map