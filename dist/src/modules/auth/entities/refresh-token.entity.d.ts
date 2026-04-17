import { User } from '../../users/entities/user.entity';
export declare class RefreshToken {
    id: string;
    token: string;
    expiresAt: Date;
    createdAt: Date;
    user: User;
    userId: string;
}
