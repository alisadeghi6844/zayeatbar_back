"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const typeorm_2 = require("typeorm");
const entities_1 = require("./entities");
let FilesService = class FilesService {
    storedFileRepository;
    constructor(storedFileRepository) {
        this.storedFileRepository = storedFileRepository;
    }
    async saveUpload(file, bucket = 'general') {
        const uploadsRoot = (0, path_1.join)(process.cwd(), 'uploads', bucket);
        await (0, promises_1.mkdir)(uploadsRoot, { recursive: true });
        const fileName = `${Date.now()}-${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(file.originalname)}`;
        const diskPath = (0, path_1.join)(uploadsRoot, fileName);
        await (0, promises_1.writeFile)(diskPath, file.buffer);
        const entity = this.storedFileRepository.create({
            originalName: file.originalname,
            fileName,
            mimeType: file.mimetype,
            size: file.size,
            diskPath,
            publicPath: `/uploads/${bucket}/${fileName}`,
            bucket,
        });
        return this.storedFileRepository.save(entity);
    }
    async findOne(id) {
        const row = await this.storedFileRepository.findOne({ where: { id } });
        if (!row) {
            throw new common_1.NotFoundException('File not found');
        }
        return row;
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.StoredFile)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FilesService);
//# sourceMappingURL=files.service.js.map