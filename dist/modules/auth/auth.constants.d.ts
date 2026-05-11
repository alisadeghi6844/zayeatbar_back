export declare const OTP_REGISTER_JWT_PURPOSE: "otp_register";
export declare const TEMP_TOKEN_EXPIRES: "15m";
export type OtpRegisterJwtPayload = {
    phone: string;
    purpose: typeof OTP_REGISTER_JWT_PURPOSE;
};
