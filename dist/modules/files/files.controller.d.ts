import { StoredFileResponseDto } from './dto';
import { FilesService } from './files.service';
export declare class FilesController {
    private readonly filesService;
    constructor(filesService: FilesService);
    upload(file?: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<StoredFileResponseDto>;
    findOne(id: string): Promise<StoredFileResponseDto>;
}
