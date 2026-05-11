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
exports.UserPublicProfileResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const enums_1 = require("../../../common/enums");
const user_public_response_dto_1 = require("./user-public-response.dto");
class UserPublicProfileResponseDto extends user_public_response_dto_1.UserPublicResponseDto {
}
exports.UserPublicProfileResponseDto = UserPublicProfileResponseDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'شناسهٔ ملی شرکت — معمولاً فقط وقتی userType برابر COMPANY است',
        nullable: true,
    }),
    __metadata("design:type", String)
], UserPublicProfileResponseDto.prototype, "companyNationalId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'سمت شخص در شرکت — معمولاً فقط برای userType شرکت',
        nullable: true,
    }),
    __metadata("design:type", String)
], UserPublicProfileResponseDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: enums_1.UserVerificationLevel,
        description: 'سطح احراز هویت حساب؛ برای نمایش اعتماد در پروفایل عمومی — با مدارک آپلودشده پیشرفت می‌کند',
    }),
    __metadata("design:type", String)
], UserPublicProfileResponseDto.prototype, "verificationLevel", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'زمان آخرین به‌روزرسانی رکورد کاربر' }),
    __metadata("design:type", Date)
], UserPublicProfileResponseDto.prototype, "updatedAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        nullable: true,
        description: 'زمان آخرین ورود معتبر (UTC) — آی‌پی در API عمومی برنمی‌گردد',
    }),
    __metadata("design:type", Date)
], UserPublicProfileResponseDto.prototype, "lastLoginAt", void 0);
//# sourceMappingURL=user-public-profile-response.dto.js.map