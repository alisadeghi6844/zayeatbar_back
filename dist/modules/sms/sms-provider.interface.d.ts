export interface SmsProvider {
    sendOtp(phone: string, code: string): Promise<void>;
    sendSimple(phone: string, message: string): Promise<void>;
}
