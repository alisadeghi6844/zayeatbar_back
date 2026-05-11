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
exports.ContactMessage = void 0;
const swagger_1 = require("@nestjs/swagger");
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
let ContactMessage = class ContactMessage extends uuid_base_entity_1.UuidBaseEntity {
};
exports.ContactMessage = ContactMessage;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'علی' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], ContactMessage.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'محمدی' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], ContactMessage.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '09123456789' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], ContactMessage.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ali@example.com', nullable: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], ContactMessage.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'درخواست همکاری' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 180 }),
    __metadata("design:type", String)
], ContactMessage.prototype, "subject", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'سلام، لطفا برای همکاری با من تماس بگیرید.' }),
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ContactMessage.prototype, "message", void 0);
exports.ContactMessage = ContactMessage = __decorate([
    (0, typeorm_1.Entity)('contact_messages'),
    (0, typeorm_1.Index)(['createdAt'])
], ContactMessage);
//# sourceMappingURL=contact-message.entity.js.map