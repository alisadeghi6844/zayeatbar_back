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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_service_1 = require("./auth.service");
const dto_1 = require("./dto");
const auth_guard_1 = require("../../common/guards/auth.guard");
const common_2 = require("../../common");
const client_ip_util_1 = require("../../common/utils/client-ip.util");
let AuthController = class AuthController {
    constructor(authService) {
        this.authService = authService;
    }
    async sendOtp(sendOtpDto) {
        return this.authService.sendOtp(sendOtpDto);
    }
    async verifyOtp(verifyOtpDto, req) {
        return this.authService.verifyOtp(verifyOtpDto, {
            ip: (0, client_ip_util_1.getClientIp)(req),
            userAgent: (0, client_ip_util_1.getClientUserAgent)(req),
        });
    }
    async login(loginDto, req) {
        return this.authService.login(loginDto, {
            ip: (0, client_ip_util_1.getClientIp)(req),
            userAgent: (0, client_ip_util_1.getClientUserAgent)(req),
        });
    }
    async refresh(refreshTokenDto) {
        return this.authService.refreshAccessToken(refreshTokenDto);
    }
    async logout(req) {
        const user = req.user;
        if (!user) {
            throw new common_1.UnauthorizedException();
        }
        return this.authService.logout(user);
    }
    async getMe(req) {
        const user = req.user;
        if (!user?.id) {
            throw new common_1.UnauthorizedException();
        }
        return this.authService.getMe(user.id);
    }
    async getProfile(req) {
        const user = req.user;
        if (!user) {
            throw new common_1.UnauthorizedException();
        }
        return this.authService.getProfile(user);
    }
    async getLoginLogs(req, query) {
        const user = req.user;
        if (!user?.id) {
            throw new common_1.UnauthorizedException();
        }
        return this.authService.getUserLoginLogs(user.id, query);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('send-otp'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({ summary: 'Send login/register OTP via SMS' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.SendOtpSuccessDto }),
    (0, swagger_1.ApiTooManyRequestsResponse)({
        description: 'Too many OTP requests for this phone (max 10 requests in 5 minutes)',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SendOtpDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "sendOtp", null);
__decorate([
    (0, common_1.Post)('verify-otp'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({ summary: 'Verify SMS OTP; login existing user or auto-create user and login' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.VerifyOtpResponseDto }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Invalid phone, invalid or expired OTP',
    }),
    (0, swagger_1.ApiTooManyRequestsResponse)({
        description: 'Too many failed verification attempts for this OTP',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.VerifyOtpDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyOtp", null);
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.LoginDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({ summary: 'Issue a new access token using a stored refresh token' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.RefreshAccessResponseDto }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Unknown, expired, or invalid refresh token' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.RefreshTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('logout'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Current authenticated user (requires access token)' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.AuthMeResponseDto }),
    (0, swagger_1.ApiUnauthorizedResponse)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getMe", null);
__decorate([
    (0, common_1.Get)('profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Get)('login-logs'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_2.SkipStandardResponse)(),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Current user login history (latest first)' }),
    (0, swagger_1.ApiOkResponse)({ type: dto_1.LoginLogsResponseDto }),
    (0, swagger_1.ApiUnauthorizedResponse)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.LoginLogsQueryDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getLoginLogs", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map