import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { LoginDto, RefreshTokenDto, SendOtpDto, VerifyOtpDto, AuthMeResponseDto } from './dto';
import { Otp, RefreshToken, UserLoginLog } from './entities';
import { User } from '../users/entities/user.entity';
export type LoginClientContext = {
    ip?: string;
    userAgent?: string;
};
import { SmsService } from '../sms/sms.service';
export type VerifyOtpResult = {
    accessToken: string;
    refreshToken: string;
};
export type LoginLogQuery = {
    page?: number;
    limit?: number;
};
export type LoginLogListResult = {
    data: UserLoginLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};
export declare class AuthService {
    private readonly configService;
    private readonly userRepository;
    private readonly otpRepository;
    private readonly refreshTokenRepository;
    private readonly userLoginLogRepository;
    private readonly smsService;
    private readonly jwtService;
    private readonly logger;
    private readonly userAccessTokenExpiresIn;
    private readonly userRefreshTokenExpiresIn;
    private readonly userRefreshTokenTtlMs;
    private otpLogLine;
    private enforceOtpSendRateLimit;
    constructor(configService: ConfigService, userRepository: Repository<User>, otpRepository: Repository<Otp>, refreshTokenRepository: Repository<RefreshToken>, userLoginLogRepository: Repository<UserLoginLog>, smsService: SmsService, jwtService: JwtService);
    private getJwtExpiresIn;
    private durationToMs;
    private recordLogin;
    sendOtp(dto: SendOtpDto): Promise<{
        success: true;
    }>;
    verifyOtp(dto: VerifyOtpDto, client?: LoginClientContext): Promise<VerifyOtpResult>;
    login(loginDto: LoginDto, client?: LoginClientContext): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            firstName: string;
            lastName: string;
        };
    }>;
    refreshAccessToken(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
    }>;
    logout(user: {
        id: string;
    }): Promise<{
        message: string;
    }>;
    getMe(userId: string): Promise<AuthMeResponseDto>;
    getProfile(user: {
        id: string;
    }): Promise<{
        id: string;
        phone: string;
        firstName: string;
        lastName: string;
    }>;
    getUserLoginLogs(userId: string, query?: LoginLogQuery): Promise<LoginLogListResult>;
    private generateTokens;
    adminSendOtp(dto: SendOtpDto): Promise<{
        success: true;
    }>;
    adminVerifyOtp(dto: VerifyOtpDto, client?: LoginClientContext): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
}
