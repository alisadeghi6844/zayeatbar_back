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
exports.ProductAttributeValue = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const category_attribute_entity_1 = require("./category-attribute.entity");
let ProductAttributeValue = class ProductAttributeValue extends uuid_base_entity_1.UuidBaseEntity {
    productId;
    attribute;
    attributeId;
    value;
};
exports.ProductAttributeValue = ProductAttributeValue;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-of-product-or-listing' }),
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ProductAttributeValue.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => category_attribute_entity_1.CategoryAttribute, { onDelete: 'CASCADE', nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'attributeId' }),
    __metadata("design:type", category_attribute_entity_1.CategoryAttribute)
], ProductAttributeValue.prototype, "attribute", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ProductAttributeValue.prototype, "attributeId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '8gb' }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], ProductAttributeValue.prototype, "value", void 0);
exports.ProductAttributeValue = ProductAttributeValue = __decorate([
    (0, typeorm_1.Entity)('product_attribute_values'),
    (0, typeorm_1.Index)(['productId', 'attributeId'], { unique: true })
], ProductAttributeValue);
//# sourceMappingURL=product-attribute-value.entity.js.map