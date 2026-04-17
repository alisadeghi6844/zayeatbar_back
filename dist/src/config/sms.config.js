"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmsConfiguration = void 0;
const config_1 = require("@nestjs/config");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class SmsConfiguration {
    provider;
    mock;
    apiKey;
    lineNumber;
    templateId;
    timeoutMs;
    apiBaseUrl;
    maxRetries;
    minIntervalMsPerPhone;
    otpParameterName;
}
exports.SmsConfiguration = SmsConfiguration;
__decorate([
    (0, class_validator_1.IsIn)(['smsir']),
    __metadata("design:type", String)
], SmsConfiguration.prototype, "provider", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], SmsConfiguration.prototype, "mock", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)((o) => !o.mock),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], SmsConfiguration.prototype, "apiKey", void 0);
__decorate([
    (0, class_validator_1.ValidateIf)((o) => !o.mock),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], SmsConfiguration.prototype, "lineNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], SmsConfiguration.prototype, "templateId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1000),
    __metadata("design:type", Number)
], SmsConfiguration.prototype, "timeoutMs", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SmsConfiguration.prototype, "apiBaseUrl", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SmsConfiguration.prototype, "maxRetries", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SmsConfiguration.prototype, "minIntervalMsPerPhone", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SmsConfiguration.prototype, "otpParameterName", void 0);
function readSmsConfigurationFromEnv() {
    const templateRaw = process.env.SMSIR_TEMPLATE_ID;
    let templateId;
    if (templateRaw !== undefined && templateRaw !== '') {
        const n = parseInt(templateRaw, 10);
        templateId = Number.isFinite(n) ? n : undefined;
    }
    return (0, class_transformer_1.plainToInstance)(SmsConfiguration, {
        provider: (process.env.SMS_PROVIDER ?? 'smsir').toLowerCase(),
        mock: process.env.SMS_MOCK === 'true' ||
            process.env.SMS_MOCK === '1' ||
            process.env.SMS_MOCK === 'yes',
        apiKey: process.env.SMSIR_API_KEY ?? '',
        lineNumber: process.env.SMSIR_LINE_NUMBER ?? '',
        templateId,
        timeoutMs: parseInt(process.env.SMS_TIMEOUT ?? '5000', 10),
        apiBaseUrl: process.env.SMSIR_BASE_URL ?? 'https://api.sms.ir/v1',
        maxRetries: parseInt(process.env.SMS_MAX_RETRIES ?? '2', 10),
        minIntervalMsPerPhone: parseInt(process.env.SMS_MIN_INTERVAL_MS ?? '0', 10),
        otpParameterName: process.env.SMSIR_OTP_PARAMETER_NAME ?? 'code',
    }, { enableImplicitConversion: true });
}
exports.default = (0, config_1.registerAs)('sms', () => {
    const config = readSmsConfigurationFromEnv();
    const errors = (0, class_validator_1.validateSync)(config, {
        forbidUnknownValues: false,
        whitelist: true,
    });
    if (errors.length > 0) {
        const msg = errors.map((e) => Object.values(e.constraints ?? {}).join(', ')).join('; ');
        throw new Error(`Invalid SMS configuration: ${msg}`);
    }
    return config;
});
//# sourceMappingURL=sms.config.js.map