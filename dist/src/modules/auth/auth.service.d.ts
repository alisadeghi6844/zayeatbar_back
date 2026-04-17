import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { LoginDto, RegisterDto, RefreshTokenDto, SendOtpDto, VerifyOtpDto, CompleteProfileDto, AuthMeResponseDto } from './dto';
import { Otp, RefreshToken } from './entities';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { SmsService } from '../sms/sms.service';
export type VerifyOtpResult = {
    isNewUser: false;
    accessToken: string;
    refreshToken: string;
} | {
    isNewUser: true;
    tempToken: string;
};
export declare class AuthService {
    private readonly configService;
    private readonly usersService;
    private readonly userRepository;
    private readonly otpRepository;
    private readonly refreshTokenRepository;
    private readonly smsService;
    private readonly jwtService;
    private readonly logger;
    private readonly userAccessTokenExpiresIn;
    private readonly userRefreshTokenExpiresIn;
    private readonly userRefreshTokenTtlMs;
    private otpLogLine;
    constructor(configService: ConfigService, usersService: UsersService, userRepository: Repository<User>, otpRepository: Repository<Otp>, refreshTokenRepository: Repository<RefreshToken>, smsService: SmsService, jwtService: JwtService);
    private getJwtExpiresIn;
    private durationToMs;
    sendOtp(dto: SendOtpDto): Promise<{
        success: true;
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<VerifyOtpResult>;
    completeProfile(dto: CompleteProfileDto, phoneFromTempToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    register(registerDto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            firstName: string | undefined;
            lastName: string | undefined;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            firstName: string | undefined;
            lastName: string | undefined;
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
        firstName: string | undefined;
        lastName: string | undefined;
    }>;
    private generateTokens;
    adminSendOtp(dto: SendOtpDto): Promise<{
        success: true;
    }>;
    adminVerifyOtp(dto: VerifyOtpDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
}
