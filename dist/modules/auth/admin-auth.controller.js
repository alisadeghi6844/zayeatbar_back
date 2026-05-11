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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminAuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_service_1 = require("./auth.service");
const dto_1 = require("./dto");
const common_2 = require("../../common");
const client_ip_util_1 = require("../../common/utils/client-ip.util");
let AdminAuthController = class AdminAuthController {
    constructor(authService) {
        this.authService = authService;
    }
    adminSendOtp(dto) {
        return this.authService.adminSendOtp(dto);
    }
    adminVerifyOtp(dto, req) {
        return this.authService.adminVerifyOtp(dto, {
            ip: (0, client_ip_util_1.getClientIp)(req),
            userAgent: (0, client_ip_util_1.getClientUserAgent)(req),
        });
    }
};
exports.AdminAuthController = AdminAuthController;
__decorate([
    (0, common_1.Post)('send-otp'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({
        summary: 'ارسال OTP به شماره ادمین',
        description: 'اگر شماره در سیستم وجود نداشته باشد یا ADMIN نباشد، خطای 401 برمی‌گردد. کد OTP از طریق SMS ارسال می‌شود.',
    }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.SendOtpSuccessDto }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'شماره در سیستم وجود ندارد یا ادمین نیست' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'فرمت شماره نامعتبر است' }),
    (0, swagger_1.ApiTooManyRequestsResponse)({
        description: 'درخواست OTP بیش از حد مجاز است (حداکثر 10 بار در 5 دقیقه)',
    }),
    (0, swagger_1.ApiServiceUnavailableResponse)({ description: 'خطا در ارسال SMS' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SendOtpDto]),
    __metadata("design:returntype", Promise)
], AdminAuthController.prototype, "adminSendOtp", null);
__decorate([
    (0, common_1.Post)('verify-otp'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({
        summary: 'تأیید OTP و دریافت توکن ادمین',
        description: 'کد OTP را تأیید می‌کند و در صورت صحت، accessToken و refreshToken صادر می‌کند.',
    }),
    (0, swagger_1.ApiOkResponse)({
        type: dto_1.VerifyOtpResponseDto,
        description: 'توکن‌های دسترسی ادمین',
    }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'کد نامعتبر یا منقضی شده' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'کاربر ادمین نیست' }),
    (0, swagger_1.ApiTooManyRequestsResponse)({ description: 'تلاش‌های ناموفق زیاد — OTP باطل شد' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.VerifyOtpDto, Object]),
    __metadata("design:returntype", Promise)
], AdminAuthController.prototype, "adminVerifyOtp", null);
exports.AdminAuthController = AdminAuthController = __decorate([
    (0, swagger_1.ApiTags)('Admin Auth'),
    (0, common_1.Controller)('admin/auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AdminAuthController);
//# sourceMappingURL=admin-auth.controller.js.map