import { ConfigService } from '@nestjs/config';
import type { SmsProvider } from './sms-provider.interface';
export declare class SmsService implements SmsProvider {
    private readonly configService;
    private readonly logger;
    private readonly http;
    private readonly cfg;
    private readonly lastSentAtByPhone;
    constructor(configService: ConfigService);
    private assertCanSend;
    private markSent;
    sendOtp(phone: string, code: string): Promise<void>;
    sendSimple(phone: string, message: string): Promise<void>;
    private parseLineNumber;
    private postWithRetry;
}
