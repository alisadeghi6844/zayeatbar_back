import type { Response } from 'express';
export declare class AccountController {
    downloadFile(filePath: string, res: Response): Promise<void>;
}
