import { registerAs } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

export class SmsConfiguration {
  @IsIn(['smsir'])
  provider: string;

  @IsBoolean()
  mock: boolean;

  @ValidateIf((o: SmsConfiguration) => !o.mock)
  @IsString()
  @MinLength(1)
  apiKey: string;

  @ValidateIf((o: SmsConfiguration) => !o.mock)
  @IsString()
  @MinLength(1)
  lineNumber: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  templateId?: number;

  @IsNumber()
  @Min(1000)
  timeoutMs: number;

  @IsString()
  apiBaseUrl: string;

  @IsNumber()
  @Min(0)
  maxRetries: number;

  @IsNumber()
  @Min(0)
  minIntervalMsPerPhone: number;

  /** Template parameter name for OTP (must match pattern in sms.ir panel, e.g. `Code` or `code`) */
  @IsString()
  otpParameterName: string;
}

function readSmsConfigurationFromEnv(): SmsConfiguration {
  const templateRaw = process.env.SMSIR_TEMPLATE_ID;
  let templateId: number | undefined;
  if (templateRaw !== undefined && templateRaw !== '') {
    const n = parseInt(templateRaw, 10);
    templateId = Number.isFinite(n) ? n : undefined;
  }

  return plainToInstance(
    SmsConfiguration,
    {
      provider: (process.env.SMS_PROVIDER ?? 'smsir').toLowerCase(),
      mock:
        process.env.SMS_MOCK === 'true' ||
        process.env.SMS_MOCK === '1' ||
        process.env.SMS_MOCK === 'yes',
      apiKey: process.env.SMSIR_API_KEY ?? '',
      lineNumber: process.env.SMSIR_LINE_NUMBER ?? '',
      templateId,
      timeoutMs: parseInt(process.env.SMS_TIMEOUT ?? '5000', 10),
      apiBaseUrl: process.env.SMSIR_BASE_URL ?? 'https://api.sms.ir/v1',
      maxRetries: parseInt(process.env.SMS_MAX_RETRIES ?? '2', 10),
      minIntervalMsPerPhone: parseInt(
        process.env.SMS_MIN_INTERVAL_MS ?? '0',
        10,
      ),
      otpParameterName: process.env.SMSIR_OTP_PARAMETER_NAME ?? 'code',
    },
    { enableImplicitConversion: true },
  );
}

export default registerAs('sms', (): SmsConfiguration => {
  const config = readSmsConfigurationFromEnv();
  const errors = validateSync(config, {
    forbidUnknownValues: false,
    whitelist: true,
  });
  if (errors.length > 0) {
    const msg = errors.map((e) => Object.values(e.constraints ?? {}).join(', ')).join('; ');
    throw new Error(`Invalid SMS configuration: ${msg}`);
  }
  return config;
});
