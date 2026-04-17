import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { StoredFile } from '../files/entities';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { IPaginationResult } from '../../common/interfaces/pagination-result.interface';
export declare class UsersService {
    private readonly userRepository;
    private readonly storedFileRepository;
    constructor(userRepository: Repository<User>, storedFileRepository: Repository<StoredFile>);
    create(createUserDto: CreateUserDto): Promise<User>;
    findAll(paginationDto: PaginationDto, search?: string, userType?: string): Promise<IPaginationResult<User>>;
    findOne(id: string): Promise<User>;
    findByPhone(phone: string): Promise<User>;
    findMe(userId: string): Promise<User>;
    updateMyAvatar(userId: string, file: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<User>;
    remove(id: string): Promise<void>;
    private withAvatarPath;
}
