import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { User } from '../../users/entities/user.entity';
export declare class UserLoginLog extends UuidBaseEntity {
    userId: string;
    user: User;
    loggedInAt: Date;
    ip: string | null;
    userAgent: string | null;
    scope: 'USER' | 'ADMIN';
}
