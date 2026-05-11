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
exports.Category = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const category_attribute_entity_1 = require("./category-attribute.entity");
const entities_1 = require("../../files/entities");
let Category = class Category extends uuid_base_entity_1.UuidBaseEntity {
};
exports.Category = Category;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'موبایل' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Category.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Category.prototype, "imageFileId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.StoredFile, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'imageFileId' }),
    __metadata("design:type", entities_1.StoredFile)
], Category.prototype, "imageFile", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '/uploads/categories/file-name.jpg',
        nullable: true,
    }),
    __metadata("design:type", String)
], Category.prototype, "imagePath", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'فلزات' }),
    __metadata("design:type", String)
], Category.prototype, "parentName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Category.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Category.prototype, "showOnHomePage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: () => Category }),
    (0, typeorm_1.ManyToOne)(() => Category, (cat) => cat.children, {
        nullable: true,
        onDelete: 'RESTRICT',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'parentId' }),
    __metadata("design:type", Category)
], Category.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Category.prototype, "parentId", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Category, (cat) => cat.parent),
    __metadata("design:type", Array)
], Category.prototype, "children", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => category_attribute_entity_1.CategoryAttribute, (attr) => attr.category, {
        cascade: true,
    }),
    __metadata("design:type", Array)
], Category.prototype, "attributes", void 0);
exports.Category = Category = __decorate([
    (0, typeorm_1.Entity)('categories')
], Category);
//# sourceMappingURL=category.entity.js.map