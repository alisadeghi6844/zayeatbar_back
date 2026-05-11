import { UserType, UserVerificationLevel } from '../../../common/enums';
export declare class AdminUpdateUserDto {
    firstName?: string;
    lastName?: string;
    userType?: UserType;
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    province?: string;
    city?: string;
    description?: string | null;
    avatarFileId?: string;
    isActive?: boolean;
    verificationLevel?: UserVerificationLevel;
}
