import {
  Injectable,
  InternalServerErrorException,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';
import type { SmsProvider } from './sms-provider.interface';
import type { SmsConfiguration } from '../../config/sms.config';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface SmsIrEnvelope {
  status?: number;
  message?: string;
  data?: unknown;
}

function isSmsIrSuccess(body: unknown): body is SmsIrEnvelope {
  return (
    typeof body === 'object' &&
    body !== null &&
    'status' in body &&
    (body as SmsIrEnvelope).status === 1
  );
}

function smsIrFailureMessage(body: unknown): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof (body as { message: unknown }).message === 'string'
  ) {
    return (body as { message: string }).message;
  }
  return 'SMS send failed';
}

function isRetryableAxiosError(err: unknown): boolean {
  if (!axios.isAxiosError(err)) {
    return false;
  }
  const ax = err as AxiosError;
  if (!ax.response) {
    return true;
  }
  const s = ax.response.status;
  return s >= 500 || s === 429;
}

@Injectable()
export class SmsService implements SmsProvider {
  private readonly logger = new Logger(SmsService.name);
  private readonly http: AxiosInstance;
  private readonly cfg: SmsConfiguration;
  private readonly lastSentAtByPhone = new Map<string, number>();

  constructor(private readonly configService: ConfigService) {
    this.cfg = this.configService.getOrThrow<SmsConfiguration>('sms');
    this.http = axios.create({
      baseURL: this.cfg.apiBaseUrl.replace(/\/$/, ''),
      timeout: this.cfg.timeoutMs,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-API-KEY': this.cfg.apiKey,
      },
      validateStatus: () => true,
    });

    this.http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      this.logger.debug(
        `SMS → ${String(config.method).toUpperCase()} ${config.baseURL ?? ''}${config.url ?? ''}`,
      );
      return config;
    });

    this.http.interceptors.response.use(
      (res) => {
        this.logger.debug(
          `SMS ← ${res.status} ${JSON.stringify(res.data).slice(0, 500)}`,
        );
        return res;
      },
      (err: AxiosError) => {
        this.logger.warn(
          `SMS network error: ${err.message}${err.response ? ` — ${err.response.status}` : ''}`,
        );
        return Promise.reject(err);
      },
    );
  }

  private assertCanSend(phone: string): void {
    if (this.cfg.minIntervalMsPerPhone <= 0) {
      return;
    }
    const last = this.lastSentAtByPhone.get(phone) ?? 0;
    const delta = Date.now() - last;
    if (delta < this.cfg.minIntervalMsPerPhone) {
      throw new HttpException(
        'Too many SMS requests for this phone number',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private markSent(phone: string): void {
    if (this.cfg.minIntervalMsPerPhone > 0) {
      this.lastSentAtByPhone.set(phone, Date.now());
    }
  }

  async sendOtp(phone: string, code: string): Promise<void> {
    if (this.cfg.mock) {
      this.logger.log(
        `[SMS mock] OTP for ${phone}: ${code} (not sent). Set SMS_MOCK=false to call sms.ir.`,
      );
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
    } else {
      await this.sendSimple(phone, `کد تایید شما: ${code}`);
    }
  }

  async sendSimple(phone: string, message: string): Promise<void> {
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

  private parseLineNumber(raw: string): number | string {
    const n = Number(raw);
    if (Number.isFinite(n) && Number.isSafeInteger(n)) {
      return n;
    }
    return raw;
  }

  private async postWithRetry(url: string, body: unknown): Promise<void> {
    const maxAttempts = 1 + Math.max(0, Math.min(this.cfg.maxRetries, 10));
    let lastErr: unknown;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const res = await this.http.post(url, body);
        const data: unknown = res.data;

        if (res.status >= 400) {
          this.logger.error(
            `SMS HTTP ${res.status} ${url}: ${JSON.stringify(data)}`,
          );
          throw new InternalServerErrorException('SMS provider rejected the request');
        }

        if (!isSmsIrSuccess(data)) {
          this.logger.error(
            `SMS logical failure ${url}: ${JSON.stringify(data)}`,
          );
          throw new InternalServerErrorException(smsIrFailureMessage(data));
        }

        return;
      } catch (err) {
        lastErr = err;
        if (err instanceof InternalServerErrorException) {
          throw err;
        }
        if (err instanceof HttpException) {
          throw err;
        }
        const retryable = isRetryableAxiosError(err);
        const lastAttempt = attempt === maxAttempts - 1;
        if (!retryable || lastAttempt) {
          this.logger.error(
            `SMS request failed after ${attempt + 1} attempt(s): ${String(err)}`,
          );
          throw new InternalServerErrorException('SMS delivery failed');
        }
        const backoff = 200 * 2 ** attempt;
        this.logger.warn(`SMS retry ${attempt + 1}/${maxAttempts - 1} after ${backoff}ms`);
        await sleep(backoff);
      }
    }

    this.logger.error(`SMS exhausted retries: ${String(lastErr)}`);
    throw new InternalServerErrorException('SMS delivery failed');
  }
}
