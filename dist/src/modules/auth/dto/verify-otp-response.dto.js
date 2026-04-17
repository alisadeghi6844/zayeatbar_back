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
exports.VerifyOtpNewUserResponseDto = exports.VerifyOtpExistingUserResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class VerifyOtpExistingUserResponseDto {
    isNewUser;
    accessToken;
    refreshToken;
}
exports.VerifyOtpExistingUserResponseDto = VerifyOtpExistingUserResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    __metadata("design:type", Boolean)
], VerifyOtpExistingUserResponseDto.prototype, "isNewUser", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VerifyOtpExistingUserResponseDto.prototype, "accessToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VerifyOtpExistingUserResponseDto.prototype, "refreshToken", void 0);
class VerifyOtpNewUserResponseDto {
    isNewUser;
    tempToken;
}
exports.VerifyOtpNewUserResponseDto = VerifyOtpNewUserResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], VerifyOtpNewUserResponseDto.prototype, "isNewUser", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Short-lived JWT carrying verified phone for completing registration',
    }),
    __metadata("design:type", String)
], VerifyOtpNewUserResponseDto.prototype, "tempToken", void 0);
//# sourceMappingURL=verify-otp-response.dto.js.map