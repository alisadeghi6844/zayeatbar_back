export declare class VerifyOtpExistingUserResponseDto {
    isNewUser: false;
    accessToken: string;
    refreshToken: string;
}
export declare class VerifyOtpNewUserResponseDto {
    isNewUser: true;
    tempToken: string;
}
