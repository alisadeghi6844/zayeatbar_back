import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
export declare class StoredFile extends UuidBaseEntity {
    originalName: string;
    fileName: string;
    mimeType: string;
    size: number;
    diskPath: string;
    publicPath: string;
    bucket: string;
}
