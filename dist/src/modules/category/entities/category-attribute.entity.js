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
exports.CategoryAttribute = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../common/enums");
const category_entity_1 = require("./category.entity");
const attribute_option_entity_1 = require("./attribute-option.entity");
let CategoryAttribute = class CategoryAttribute extends uuid_base_entity_1.UuidBaseEntity {
    category;
    categoryId;
    name;
    key;
    type;
    isRequired;
    isFilterable;
    order;
    options;
};
exports.CategoryAttribute = CategoryAttribute;
__decorate([
    (0, typeorm_1.ManyToOne)(() => category_entity_1.Category, (cat) => cat.attributes, {
        onDelete: 'CASCADE',
        nullable: false,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'categoryId' }),
    __metadata("design:type", category_entity_1.Category)
], CategoryAttribute.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], CategoryAttribute.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'RAM' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], CategoryAttribute.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ram' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], CategoryAttribute.prototype, "key", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: enums_1.AttributeType, example: enums_1.AttributeType.SELECT }),
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.AttributeType }),
    __metadata("design:type", String)
], CategoryAttribute.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], CategoryAttribute.prototype, "isRequired", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], CategoryAttribute.prototype, "isFilterable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 0 }),
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], CategoryAttribute.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => attribute_option_entity_1.AttributeOption, (opt) => opt.attribute, { cascade: true }),
    __metadata("design:type", Array)
], CategoryAttribute.prototype, "options", void 0);
exports.CategoryAttribute = CategoryAttribute = __decorate([
    (0, typeorm_1.Entity)('category_attributes'),
    (0, typeorm_1.Index)(['category', 'key'], { unique: true })
], CategoryAttribute);
//# sourceMappingURL=category-attribute.entity.js.map