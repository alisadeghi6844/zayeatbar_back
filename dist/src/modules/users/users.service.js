"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const user_entity_1 = require("./entities/user.entity");
const entities_1 = require("../files/entities");
let UsersService = class UsersService {
    userRepository;
    storedFileRepository;
    constructor(userRepository, storedFileRepository) {
        this.userRepository = userRepository;
        this.storedFileRepository = storedFileRepository;
    }
    async create(createUserDto) {
        const existing = await this.userRepository.findOne({
            where: { phone: createUserDto.phone },
        });
        if (existing) {
            throw new common_1.ConflictException('User with this phone already exists');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        const { password, ...rest } = createUserDto;
        void password;
        const user = this.userRepository.create({
            ...rest,
            password: hashedPassword,
        });
        return this.userRepository.save(user);
    }
    async findAll(paginationDto, search, userType) {
        const page = paginationDto.page ?? 1;
        const limit = paginationDto.limit ?? 10;
        const skip = (page - 1) * limit;
        const qb = this.userRepository.createQueryBuilder('user');
        if (search?.trim()) {
            const term = `%${search.trim()}%`;
            qb.andWhere('(user.phone ILIKE :term OR user.firstName ILIKE :term OR user.lastName ILIKE :term)', { term });
        }
        if (userType?.trim()) {
            qb.andWhere('user.userType = :userType', { userType: userType.trim() });
        }
        qb.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            data,
            total,
            page,
            limit,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        };
    }
    async findOne(id) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findByPhone(phone) {
        const user = await this.userRepository.findOne({ where: { phone } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async findMe(userId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['avatarFile'],
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.withAvatarPath(user);
    }
    async updateMyAvatar(userId, file) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const uploadsRoot = (0, path_1.join)(process.cwd(), 'uploads', 'avatars');
        await (0, promises_1.mkdir)(uploadsRoot, { recursive: true });
        const fileName = `${Date.now()}-${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(file.originalname)}`;
        const diskPath = (0, path_1.join)(uploadsRoot, fileName);
        await (0, promises_1.writeFile)(diskPath, file.buffer);
        const savedFile = await this.storedFileRepository.save(this.storedFileRepository.create({
            originalName: file.originalname,
            fileName,
            mimeType: file.mimetype,
            size: file.size,
            diskPath,
            publicPath: `/uploads/avatars/${fileName}`,
            bucket: 'avatars',
        }));
        await this.userRepository.update(userId, { avatarFileId: savedFile.id });
        return this.findMe(userId);
    }
    async update(id, updateUserDto) {
        await this.findOne(id);
        if (updateUserDto.phone) {
            const existing = await this.userRepository.findOne({
                where: { phone: updateUserDto.phone },
            });
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException('User with this phone already exists');
            }
        }
        await this.userRepository.update(id, updateUserDto);
        return this.findOne(id);
    }
    async remove(id) {
        await this.findOne(id);
        await this.userRepository.delete(id);
    }
    withAvatarPath(user) {
        return {
            ...user,
            avatarPath: user.avatarFile?.publicPath ?? undefined,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.StoredFile)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map