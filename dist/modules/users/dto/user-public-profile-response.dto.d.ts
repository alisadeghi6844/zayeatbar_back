import { UserVerificationLevel } from '../../../common/enums';
import { UserPublicResponseDto } from './user-public-response.dto';
export declare class UserPublicProfileResponseDto extends UserPublicResponseDto {
    companyNationalId?: string | null;
    role?: string | null;
    verificationLevel: UserVerificationLevel;
    updatedAt: Date;
    lastLoginAt?: Date | null;
}
