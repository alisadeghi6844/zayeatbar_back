import { AuthService } from './auth.service';
import { SendOtpDto, VerifyOtpDto, SendOtpSuccessDto } from './dto';
export declare class AdminAuthController {
    private readonly authService;
    constructor(authService: AuthService);
    adminSendOtp(dto: SendOtpDto): Promise<SendOtpSuccessDto>;
    adminVerifyOtp(dto: VerifyOtpDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
}
