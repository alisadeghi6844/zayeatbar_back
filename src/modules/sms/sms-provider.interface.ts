/**
 * Pluggable SMS delivery (sms.ir today; e.g. Kavenegar later). {@link SmsService} is the default implementation.
 */
export interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
  sendSimple(phone: string, message: string): Promise<void>;
}
