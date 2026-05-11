import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { User } from '../../users/entities/user.entity';
import { StoredFile } from '../../files/entities/stored-file.entity';
export declare enum SpecialBannerStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare class SpecialBanner extends UuidBaseEntity {
    userId: string;
    user: User;
    title: string;
    description: string;
    imageFileId: string;
    imageFile: StoredFile;
    status: SpecialBannerStatus;
    rejectReason: string | null;
    startAt: Date | null;
    endAt: Date | null;
    isActive: boolean;
}
