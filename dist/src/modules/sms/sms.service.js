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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var SmsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function isSmsIrSuccess(body) {
    return (typeof body === 'object' &&
        body !== null &&
        'status' in body &&
        body.status === 1);
}
function smsIrFailureMessage(body) {
    if (typeof body === 'object' &&
        body !== null &&
        'message' in body &&
        typeof body.message === 'string') {
        return body.message;
    }
    return 'SMS send failed';
}
function isRetryableAxiosError(err) {
    if (!axios_1.default.isAxiosError(err)) {
        return false;
    }
    const ax = err;
    if (!ax.response) {
        return true;
    }
    const s = ax.response.status;
    return s >= 500 || s === 429;
}
let SmsService = SmsService_1 = class SmsService {
    configService;
    logger = new common_1.Logger(SmsService_1.name);
    http;
    cfg;
    lastSentAtByPhone = new Map();
    constructor(configService) {
        this.configService = configService;
        this.cfg = this.configService.getOrThrow('sms');
        this.http = axios_1.default.create({
            baseURL: this.cfg.apiBaseUrl.replace(/\/$/, ''),
            timeout: this.cfg.timeoutMs,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-API-KEY': this.cfg.apiKey,
            },
            validateStatus: () => true,
        });
        this.http.interceptors.request.use((config) => {
            this.logger.debug(`SMS → ${String(config.method).toUpperCase()} ${config.baseURL ?? ''}${config.url ?? ''}`);
            return config;
        });
        this.http.interceptors.response.use((res) => {
            this.logger.debug(`SMS ← ${res.status} ${JSON.stringify(res.data).slice(0, 500)}`);
            return res;
        }, (err) => {
            this.logger.warn(`SMS network error: ${err.message}${err.response ? ` — ${err.response.status}` : ''}`);
            return Promise.reject(err);
        });
    }
    assertCanSend(phone) {
        if (this.cfg.minIntervalMsPerPhone <= 0) {
            return;
        }
        const last = this.lastSentAtByPhone.get(phone) ?? 0;
        const delta = Date.now() - last;
        if (delta < this.cfg.minIntervalMsPerPhone) {
            throw new common_1.HttpException('Too many SMS requests for this phone number', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    markSent(phone) {
        if (this.cfg.minIntervalMsPerPhone > 0) {
            this.lastSentAtByPhone.set(phone, Date.now());
        }
    }
    async sendOtp(phone, code) {
        if (this.cfg.mock) {
            this.logger.log(`[SMS mock] OTP for ${phone}: ${code} (not sent). Set SMS_MOCK=false to call sms.ir.`);
            return;
        }
        if (this.cfg.templateId != null) {
            this.assertCanSend(phone);
            await this.postWithRetry('/send/verify', {
                mobile: phone,
                templateId: this.cfg.templateId,
                parameters: [{ name: this.cfg.otpParameterName, value: code }],
            });
            this.markSent(phone);
        }
        else {
            await this.sendSimple(phone, `کد تایید شما: ${code}`);
        }
    }
    async sendSimple(phone, message) {
        if (this.cfg.mock) {
            this.logger.log(`[SMS mock] Simple SMS to ${phone}: ${message}`);
            return;
        }
        this.assertCanSend(phone);
        const lineNumber = this.parseLineNumber(this.cfg.lineNumber);
        await this.postWithRetry('/send/bulk', {
            lineNumber,
            messageText: message,
            mobiles: [phone],
            sendDateTime: null,
        });
        this.markSent(phone);
    }
    parseLineNumber(raw) {
        const n = Number(raw);
        if (Number.isFinite(n) && Number.isSafeInteger(n)) {
            return n;
        }
        return raw;
    }
    async postWithRetry(url, body) {
        const maxAttempts = 1 + Math.max(0, Math.min(this.cfg.maxRetries, 10));
        let lastErr;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            try {
                const res = await this.http.post(url, body);
                const data = res.data;
                if (res.status >= 400) {
                    this.logger.error(`SMS HTTP ${res.status} ${url}: ${JSON.stringify(data)}`);
                    throw new common_1.InternalServerErrorException('SMS provider rejected the request');
                }
                if (!isSmsIrSuccess(data)) {
                    this.logger.error(`SMS logical failure ${url}: ${JSON.stringify(data)}`);
                    throw new common_1.InternalServerErrorException(smsIrFailureMessage(data));
                }
                return;
            }
            catch (err) {
                lastErr = err;
                if (err instanceof common_1.InternalServerErrorException) {
                    throw err;
                }
                if (err instanceof common_1.HttpException) {
                    throw err;
                }
                const retryable = isRetryableAxiosError(err);
                const lastAttempt = attempt === maxAttempts - 1;
                if (!retryable || lastAttempt) {
                    this.logger.error(`SMS request failed after ${attempt + 1} attempt(s): ${String(err)}`);
                    throw new common_1.InternalServerErrorException('SMS delivery failed');
                }
                const backoff = 200 * 2 ** attempt;
                this.logger.warn(`SMS retry ${attempt + 1}/${maxAttempts - 1} after ${backoff}ms`);
                await sleep(backoff);
            }
        }
        this.logger.error(`SMS exhausted retries: ${String(lastErr)}`);
        throw new common_1.InternalServerErrorException('SMS delivery failed');
    }
};
exports.SmsService = SmsService;
exports.SmsService = SmsService = SmsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SmsService);
//# sourceMappingURL=sms.service.js.map