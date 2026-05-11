export declare class SmsConfiguration {
    provider: string;
    mock: boolean;
    apiKey: string;
    lineNumber: string;
    templateId?: number;
    timeoutMs: number;
    apiBaseUrl: string;
    maxRetries: number;
    minIntervalMsPerPhone: number;
    otpParameterName: string;
}
declare const _default: (() => SmsConfiguration) & import("@nestjs/config").ConfigFactoryKeyHost<SmsConfiguration>;
export default _default;
