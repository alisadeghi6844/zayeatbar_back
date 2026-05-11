import { UserType, UserVerificationLevel } from '../../../common/enums';
export declare class AuthMeResponseDto {
    id: string;
    phone: string;
    firstName?: string | null;
    lastName?: string | null;
    userType: UserType;
    isProfileComplete: boolean;
    verificationLevel: UserVerificationLevel;
}
