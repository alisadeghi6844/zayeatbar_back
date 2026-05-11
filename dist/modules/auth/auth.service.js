"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const entities_1 = require("./entities");
const user_entity_1 = require("../users/entities/user.entity");
const bcrypt = __importStar(require("bcrypt"));
const enums_1 = require("../../common/enums");
const iranian_phone_util_1 = require("../../common/utils/iranian-phone.util");
const sms_service_1 = require("../sms/sms.service");
const OTP_TTL_MS = 2 * 60_000;
const OTP_SEND_WINDOW_MS = 5 * 60_000;
const OTP_SEND_MAX_CALLS_PER_WINDOW = 10;
const OTP_MAX_FAILED_ATTEMPTS = 5;
const ADMIN_ACCESS_TOKEN_EXPIRES_IN = '1h';
const ADMIN_REFRESH_TOKEN_EXPIRES_IN = '1d';
let AuthService = AuthService_1 = class AuthService {
    otpLogLine(params) {
        return `OTP|scope=${params.scope}|phone=${params.phone}|code=${params.code}|expiresAt=${params.expiresAt.toISOString()}`;
    }
    async enforceOtpSendRateLimit(phone) {
        const windowStart = new Date(Date.now() - OTP_SEND_WINDOW_MS);
        const recentRequestsCount = await this.otpRepository.count({
            where: {
                phone,
                createdAt: (0, typeorm_2.MoreThanOrEqual)(windowStart),
            },
        });
        if (recentRequestsCount >= OTP_SEND_MAX_CALLS_PER_WINDOW) {
            this.logger.warn(`OTP send blocked phone=${phone} reason=rate_limit windowMs=${OTP_SEND_WINDOW_MS} limit=${OTP_SEND_MAX_CALLS_PER_WINDOW}`);
            throw new common_1.HttpException('Too many OTP requests. Please try again later.', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    constructor(configService, userRepository, otpRepository, refreshTokenRepository, userLoginLogRepository, smsService, jwtService) {
        this.configService = configService;
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.userLoginLogRepository = userLoginLogRepository;
        this.smsService = smsService;
        this.jwtService = jwtService;
        this.logger = new common_1.Logger(AuthService_1.name);
        this.userAccessTokenExpiresIn = this.getJwtExpiresIn('JWT_ACCESS_EXPIRES_IN', '10d');
        this.userRefreshTokenExpiresIn = this.getJwtExpiresIn('JWT_REFRESH_EXPIRES_IN', '16d');
        this.userRefreshTokenTtlMs = this.durationToMs(this.userRefreshTokenExpiresIn);
    }
    getJwtExpiresIn(configKey, fallback) {
        const value = this.configService.get(configKey);
        return value?.trim() ? value : fallback;
    }
    durationToMs(duration) {
        if (typeof duration === 'number') {
            return duration * 1000;
        }
        const match = duration.trim().match(/^(\d+)([smhd])$/i);
        if (!match)
            return 16 * 24 * 60 * 60 * 1000;
        const value = Number(match[1]);
        const unit = match[2].toLowerCase();
        const unitMs = {
            s: 1000,
            m: 60 * 1000,
            h: 60 * 60 * 1000,
            d: 24 * 60 * 60 * 1000,
        };
        return value * unitMs[unit];
    }
    async recordLogin(userId, options) {
        const now = new Date();
        const ip = options.ip ? options.ip.slice(0, 45) : null;
        const userAgent = options.userAgent ? options.userAgent.slice(0, 512) : null;
        await this.userLoginLogRepository.save(this.userLoginLogRepository.create({
            userId,
            loggedInAt: now,
            ip,
            userAgent,
            scope: options.scope,
        }));
        await this.userRepository.update({ id: userId }, { lastLoginAt: now, lastLoginIp: ip ?? undefined });
    }
    async sendOtp(dto) {
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(dto.phone);
        if (!phone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        this.logger.log(`OTP send requested phone=${phone} time=${new Date().toISOString()}`);
        await this.enforceOtpSendRateLimit(phone);
        const code = String((0, crypto_1.randomInt)(10_000, 100_000));
        const expiresAt = new Date(Date.now() + OTP_TTL_MS);
        this.logger.log(this.otpLogLine({ scope: 'USER', phone, code, expiresAt }));
        let newOtpId;
        await this.otpRepository.manager.transaction(async (trx) => {
            await trx.update(entities_1.Otp, { phone, isUsed: false }, { isUsed: true });
            const saved = await trx.save(trx.create(entities_1.Otp, {
                phone,
                code,
                expiresAt,
                isUsed: false,
                attempts: 0,
            }));
            newOtpId = saved.id;
        });
        try {
            await this.smsService.sendOtp(phone, code);
        }
        catch {
            await this.otpRepository.delete(newOtpId);
            throw new common_1.ServiceUnavailableException('SMS delivery failed');
        }
        return { success: true };
    }
    async verifyOtp(dto, client) {
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(dto.phone);
        if (!phone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        const code = dto.code.trim();
        const otp = await this.otpRepository.findOne({
            where: { phone, isUsed: false },
            order: { createdAt: 'DESC' },
        });
        if (!otp) {
            this.logger.warn(`OTP verify failed phone=${phone} reason=no_active_otp time=${new Date().toISOString()}`);
            throw new common_1.BadRequestException('Invalid OTP code');
        }
        const now = new Date();
        if (otp.expiresAt < now) {
            this.logger.warn(`OTP verify failed phone=${phone} reason=expired time=${new Date().toISOString()}`);
            throw new common_1.BadRequestException('OTP has expired');
        }
        if (otp.code !== code) {
            await this.otpRepository.increment({ id: otp.id }, 'attempts', 1);
            const updated = await this.otpRepository.findOne({
                where: { id: otp.id },
            });
            const attempts = updated?.attempts ?? 0;
            this.logger.warn(`OTP verify failed phone=${phone} reason=wrong_code attempts=${attempts} time=${new Date().toISOString()}`);
            if (attempts > OTP_MAX_FAILED_ATTEMPTS) {
                await this.otpRepository.update(otp.id, { isUsed: true });
                throw new common_1.HttpException('Too many failed verification attempts. Request a new OTP.', common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
            throw new common_1.BadRequestException('Invalid OTP code');
        }
        await this.otpRepository.update(otp.id, { isUsed: true });
        let user = await this.userRepository.findOne({ where: { phone } });
        if (!user) {
            user = await this.userRepository.save(this.userRepository.create({
                phone,
                firstName: dto.firstName,
                lastName: dto.lastName,
                province: dto.province,
                city: dto.city,
                userType: dto.userType ?? enums_1.UserType.INDIVIDUAL,
                companyName: dto.companyName,
                role: dto.role,
                marketSide: dto.marketSide,
                verificationLevel: enums_1.UserVerificationLevel.LEVEL_1_LOGGED_IN,
                isVerified: true,
            }));
        }
        const tokens = await this.generateTokens(user.id);
        await this.recordLogin(user.id, {
            ip: client?.ip,
            userAgent: client?.userAgent,
            scope: 'USER',
        });
        return tokens;
    }
    async login(loginDto, client) {
        const user = await this.userRepository.findOne({
            where: { phone: loginDto.phone },
            select: [
                'id',
                'phone',
                'password',
                'firstName',
                'lastName',
                'createdAt',
                'updatedAt',
            ],
        });
        if (!user?.password ||
            !(await bcrypt.compare(loginDto.password, user.password))) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens(user.id);
        await this.recordLogin(user.id, {
            ip: client?.ip,
            userAgent: client?.userAgent,
            scope: 'USER',
        });
        return {
            user: {
                id: user.id,
                phone: user.phone,
                firstName: user.firstName,
                lastName: user.lastName,
            },
            ...tokens,
        };
    }
    async refreshAccessToken(refreshTokenDto) {
        const row = await this.refreshTokenRepository.findOne({
            where: { token: refreshTokenDto.refreshToken },
        });
        if (!row || row.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(refreshTokenDto.refreshToken);
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (typeof payload.sub !== 'string' || payload.sub !== row.userId) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.userRepository.findOne({ where: { id: row.userId } });
        const role = user?.systemRole ?? enums_1.SystemRole.USER;
        const isAdmin = role === enums_1.SystemRole.ADMIN || role === enums_1.SystemRole.SUPER_ADMIN;
        const accessToken = this.jwtService.sign({ sub: row.userId, systemRole: role }, {
            expiresIn: isAdmin
                ? ADMIN_ACCESS_TOKEN_EXPIRES_IN
                : this.userAccessTokenExpiresIn,
        });
        return { accessToken };
    }
    async logout(user) {
        await this.refreshTokenRepository.delete({ userId: user.id });
        return { message: 'Logged out successfully' };
    }
    async getMe(userId) {
        const userProfile = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!userProfile) {
            throw new common_1.NotFoundException('User not found');
        }
        const hasFirstName = userProfile.firstName != null &&
            String(userProfile.firstName).trim().length > 0;
        const hasUserType = userProfile.userType != null;
        return {
            id: userProfile.id,
            phone: userProfile.phone,
            firstName: userProfile.firstName ?? null,
            lastName: userProfile.lastName ?? null,
            userType: userProfile.userType,
            isProfileComplete: hasFirstName && hasUserType,
            verificationLevel: userProfile.verificationLevel,
        };
    }
    async getProfile(user) {
        const userProfile = await this.userRepository.findOne({
            where: { id: user.id },
        });
        if (!userProfile) {
            throw new common_1.NotFoundException('User not found');
        }
        return {
            id: userProfile.id,
            phone: userProfile.phone,
            firstName: userProfile.firstName,
            lastName: userProfile.lastName,
        };
    }
    async getUserLoginLogs(userId, query = {}) {
        const page = Math.max(1, Number(query.page ?? 1));
        const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
        const skip = (page - 1) * limit;
        const [data, total] = await this.userLoginLogRepository.findAndCount({
            where: { userId },
            order: { loggedInAt: 'DESC' },
            skip,
            take: limit,
        });
        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async generateTokens(userId, scope = 'USER') {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        const payload = {
            sub: userId,
            systemRole: user?.systemRole ?? enums_1.SystemRole.USER,
        };
        const isAdmin = scope === 'ADMIN';
        const accessToken = this.jwtService.sign(payload, {
            expiresIn: isAdmin
                ? ADMIN_ACCESS_TOKEN_EXPIRES_IN
                : this.userAccessTokenExpiresIn,
        });
        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: isAdmin
                ? ADMIN_REFRESH_TOKEN_EXPIRES_IN
                : this.userRefreshTokenExpiresIn,
        });
        await this.refreshTokenRepository.save(this.refreshTokenRepository.create({
            token: refreshToken,
            userId,
            expiresAt: new Date(Date.now() +
                (isAdmin
                    ? 24 * 60 * 60 * 1000
                    : this.userRefreshTokenTtlMs)),
        }));
        return { accessToken, refreshToken };
    }
    async adminSendOtp(dto) {
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(dto.phone);
        if (!phone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        const admin = await this.userRepository.findOne({ where: { phone } });
        if (!admin ||
            (admin.systemRole !== enums_1.SystemRole.ADMIN &&
                admin.systemRole !== enums_1.SystemRole.SUPER_ADMIN)) {
            throw new common_1.UnauthorizedException('No admin account found for this phone number');
        }
        this.logger.log(`[Admin OTP] send requested phone=${phone}`);
        await this.enforceOtpSendRateLimit(phone);
        const code = String((0, crypto_1.randomInt)(10_000, 100_000));
        const expiresAt = new Date(Date.now() + OTP_TTL_MS);
        this.logger.log(this.otpLogLine({ scope: 'ADMIN', phone, code, expiresAt }));
        let newOtpId;
        await this.otpRepository.manager.transaction(async (trx) => {
            await trx.update(entities_1.Otp, { phone, isUsed: false }, { isUsed: true });
            const saved = await trx.save(trx.create(entities_1.Otp, { phone, code, expiresAt, isUsed: false, attempts: 0 }));
            newOtpId = saved.id;
        });
        try {
            await this.smsService.sendOtp(phone, code);
        }
        catch {
            await this.otpRepository.delete(newOtpId);
            throw new common_1.ServiceUnavailableException('SMS delivery failed');
        }
        return { success: true };
    }
    async adminVerifyOtp(dto, client) {
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(dto.phone);
        if (!phone) {
            throw new common_1.BadRequestException('Invalid Iranian mobile number');
        }
        const code = dto.code.trim();
        const otp = await this.otpRepository.findOne({
            where: { phone, isUsed: false },
            order: { createdAt: 'DESC' },
        });
        if (!otp) {
            this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=no_active_otp`);
            throw new common_1.BadRequestException('Invalid OTP code');
        }
        if (otp.expiresAt < new Date()) {
            this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=expired`);
            throw new common_1.BadRequestException('OTP has expired');
        }
        if (otp.code !== code) {
            await this.otpRepository.increment({ id: otp.id }, 'attempts', 1);
            const updated = await this.otpRepository.findOne({ where: { id: otp.id } });
            const attempts = updated?.attempts ?? 0;
            this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=wrong_code attempts=${attempts}`);
            if (attempts > OTP_MAX_FAILED_ATTEMPTS) {
                await this.otpRepository.update(otp.id, { isUsed: true });
                throw new common_1.HttpException('Too many failed verification attempts. Request a new OTP.', common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
            throw new common_1.BadRequestException('Invalid OTP code');
        }
        await this.otpRepository.update(otp.id, { isUsed: true });
        const admin = await this.userRepository.findOne({ where: { phone } });
        if (!admin ||
            (admin.systemRole !== enums_1.SystemRole.ADMIN &&
                admin.systemRole !== enums_1.SystemRole.SUPER_ADMIN)) {
            throw new common_1.UnauthorizedException('Access denied');
        }
        this.logger.log(`[Admin OTP] login success phone=${phone}`);
        const tokens = await this.generateTokens(admin.id, 'ADMIN');
        await this.recordLogin(admin.id, {
            ip: client?.ip,
            userAgent: client?.userAgent,
            scope: 'ADMIN',
        });
        return tokens;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.Otp)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.RefreshToken)),
    __param(4, (0, typeorm_1.InjectRepository)(entities_1.UserLoginLog)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        sms_service_1.SmsService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map