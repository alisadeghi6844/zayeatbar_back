import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
export declare class ContactMessage extends UuidBaseEntity {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string | null;
    subject: string;
    message: string;
}
