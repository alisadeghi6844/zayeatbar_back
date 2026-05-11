import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { BannerPosition } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';
export declare class Banner extends UuidBaseEntity {
    userId: string;
    user: User;
    image: string;
    link: string;
    position: BannerPosition;
    startAt: Date;
    endAt: Date;
    isActive: boolean;
}
