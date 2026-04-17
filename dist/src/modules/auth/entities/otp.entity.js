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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Otp = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
let Otp = class Otp {
    id;
    phone;
    code;
    expiresAt;
    isUsed;
    attempts;
    createdAt;
    constructor() {
        if (!this.expiresAt) {
            this.expiresAt = new Date(Date.now() + 2 * 60 * 1000);
        }
    }
};
exports.Otp = Otp;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Unique identifier',
        example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Otp.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Phone number for OTP',
        example: '+1234567890',
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 20,
    }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Otp.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'OTP code',
        example: '123456',
    }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 10,
    }),
    __metadata("design:type", String)
], Otp.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'OTP expiration timestamp',
        example: '2024-01-01T00:02:00.000Z',
    }),
    (0, typeorm_1.Column)({
        type: 'timestamp',
    }),
    __metadata("design:type", Date)
], Otp.prototype, "expiresAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Whether the OTP has been used',
        example: false,
    }),
    (0, typeorm_1.Column)({
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], Otp.prototype, "isUsed", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Failed verification attempts for this OTP (wrong code)',
        example: 0,
        default: 0,
    }),
    (0, typeorm_1.Column)({
        type: 'int',
        default: 0,
    }),
    __metadata("design:type", Number)
], Otp.prototype, "attempts", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Creation timestamp',
        example: '2024-01-01T00:00:00.000Z',
    }),
    (0, typeorm_1.CreateDateColumn)({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
    }),
    __metadata("design:type", Date)
], Otp.prototype, "createdAt", void 0);
exports.Otp = Otp = __decorate([
    (0, typeorm_1.Entity)('otps'),
    __metadata("design:paramtypes", [])
], Otp);
//# sourceMappingURL=otp.entity.js.map