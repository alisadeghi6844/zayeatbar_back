import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RefreshTokenDto, SendOtpDto, SendOtpSuccessDto, VerifyOtpDto, CompleteProfileDto, CompleteProfileResponseDto, RefreshAccessResponseDto, AuthMeResponseDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    sendOtp(sendOtpDto: SendOtpDto): Promise<SendOtpSuccessDto>;
    verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<import("./auth.service").VerifyOtpResult>;
    completeProfile(req: Request, dto: CompleteProfileDto): Promise<CompleteProfileResponseDto>;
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
    refresh(refreshTokenDto: RefreshTokenDto): Promise<RefreshAccessResponseDto>;
    logout(req: Request): Promise<{
        message: string;
    }>;
    getMe(req: Request): Promise<AuthMeResponseDto>;
    getProfile(req: Request): Promise<{
        id: string;
        phone: string;
        firstName: string | undefined;
        lastName: string | undefined;
    }>;
}
