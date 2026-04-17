export const OTP_REGISTER_JWT_PURPOSE = 'otp_register' as const;

export const TEMP_TOKEN_EXPIRES = '15m' as const;

export type OtpRegisterJwtPayload = {
  phone: string;
  purpose: typeof OTP_REGISTER_JWT_PURPOSE;
};
