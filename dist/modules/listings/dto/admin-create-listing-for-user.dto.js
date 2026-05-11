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
exports.AdminCreateListingForUserDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const is_iranian_mobile_validator_1 = require("../../../common/validations/is-iranian-mobile.validator");
const create_listing_dto_1 = require("./create-listing.dto");
class AdminCreateListingForUserDto extends create_listing_dto_1.CreateListingDto {
}
exports.AdminCreateListingForUserDto = AdminCreateListingForUserDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        format: 'uuid',
        description: 'User id who will own this listing (required when phone is not provided)',
    }),
    (0, class_validator_1.ValidateIf)((o) => !o.phone?.trim()),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], AdminCreateListingForUserDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '09123456789',
        description: 'Iranian mobile number of listing owner (required when userId is not provided)',
    }),
    (0, class_validator_1.ValidateIf)((o) => !o.userId?.trim()),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, is_iranian_mobile_validator_1.IsIranianMobile)(),
    __metadata("design:type", String)
], AdminCreateListingForUserDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'شرکت بازیافت نمونه',
        description: 'Company name (optional). When user is not selected/found, listing company defaults to the admin that created it.',
    }),
    (0, class_validator_1.ValidateIf)((o) => !o.userId?.trim()),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === undefined || value === null)
            return undefined;
        const trimmed = String(value).trim();
        return trimmed.length ? trimmed : undefined;
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], AdminCreateListingForUserDto.prototype, "companyName", void 0);
//# sourceMappingURL=admin-create-listing-for-user.dto.js.map