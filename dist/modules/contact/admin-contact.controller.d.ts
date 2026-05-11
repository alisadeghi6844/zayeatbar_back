import { ContactService } from './contact.service';
import { AdminContactMessagesQueryDto } from './dto';
export declare class AdminContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    findAll(query: AdminContactMessagesQueryDto): Promise<{
        data: import("./entities").ContactMessage[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
}
