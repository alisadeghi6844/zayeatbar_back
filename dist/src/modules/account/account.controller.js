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
exports.AccountController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const fs_1 = require("fs");
const path_1 = require("path");
const common_2 = require("../../common");
let AccountController = class AccountController {
    async downloadFile(filePath, res) {
        if (!filePath?.trim()) {
            throw new common_1.BadRequestException('path is required');
        }
        if (!filePath.startsWith('/uploads/')) {
            throw new common_1.BadRequestException('Only /uploads paths are allowed');
        }
        const normalizedRelativePath = filePath.replace(/^\/+/, '');
        if ((0, path_1.isAbsolute)(normalizedRelativePath)) {
            throw new common_1.BadRequestException('Invalid file path');
        }
        const uploadsRoot = (0, path_1.resolve)(process.cwd(), 'uploads');
        const absolutePath = (0, path_1.resolve)(process.cwd(), normalizedRelativePath);
        const rel = (0, path_1.relative)(uploadsRoot, absolutePath);
        if (rel.startsWith('..') || rel.includes('..\\') || rel.includes('../')) {
            throw new common_1.BadRequestException('Invalid file path');
        }
        if (!(0, fs_1.existsSync)(absolutePath)) {
            throw new common_1.BadRequestException('File not found');
        }
        res.setHeader('Content-Disposition', `attachment; filename="${absolutePath.split(/[\\/]/).pop()}"`);
        (0, fs_1.createReadStream)(absolutePath).pipe(res);
    }
};
exports.AccountController = AccountController;
__decorate([
    (0, common_1.Get)('files/download'),
    (0, common_2.SkipStandardResponse)(),
    (0, swagger_1.ApiOperation)({ summary: 'Download file by project path' }),
    (0, swagger_1.ApiQuery)({
        name: 'path',
        required: true,
        description: 'File path like /uploads/avatars/file.jpg',
    }),
    __param(0, (0, common_1.Query)('path')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AccountController.prototype, "downloadFile", null);
exports.AccountController = AccountController = __decorate([
    (0, swagger_1.ApiTags)('Account'),
    (0, common_1.Controller)('account')
], AccountController);
//# sourceMappingURL=account.controller.js.map