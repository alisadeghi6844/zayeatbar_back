import { Repository } from 'typeorm';
import { ContactMessage } from './entities';
import { AdminContactMessagesQueryDto, CreateContactMessageDto } from './dto';
export declare class ContactService {
    private readonly contactMessageRepository;
    constructor(contactMessageRepository: Repository<ContactMessage>);
    createMessage(dto: CreateContactMessageDto): Promise<ContactMessage>;
    findAllForAdmin(query: AdminContactMessagesQueryDto): Promise<{
        data: ContactMessage[];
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
