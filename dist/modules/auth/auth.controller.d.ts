import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, SendOtpDto, SendOtpSuccessDto, VerifyOtpDto, RefreshAccessResponseDto, AuthMeResponseDto, LoginLogsQueryDto, LoginLogsResponseDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    sendOtp(sendOtpDto: SendOtpDto): Promise<SendOtpSuccessDto>;
    verifyOtp(verifyOtpDto: VerifyOtpDto, req: Request): Promise<import("./auth.service").VerifyOtpResult>;
    login(loginDto: LoginDto, req: Request): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            firstName: string;
            lastName: string;
        };
    }>;
    refresh(refreshTokenDto: RefreshTokenDto): Promise<RefreshAccessResponseDto>;
    logout(req: Request): Promise<{
        message: string;
    }>;
    getMe(req: Request): Promise<AuthMeResponseDto>;
    getProfile(req: Request): Promise<{
        id: string;
        phone: string;
        firstName: string;
        lastName: string;
    }>;
    getLoginLogs(req: Request, query: LoginLogsQueryDto): Promise<LoginLogsResponseDto>;
}
