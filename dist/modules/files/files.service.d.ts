import { Repository } from 'typeorm';
import { StoredFile } from './entities';
type UploadLike = {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
};
export declare class FilesService {
    private readonly storedFileRepository;
    constructor(storedFileRepository: Repository<StoredFile>);
    saveUpload(file: UploadLike, bucket?: string): Promise<StoredFile>;
    findOne(id: string): Promise<StoredFile>;
}
export {};
