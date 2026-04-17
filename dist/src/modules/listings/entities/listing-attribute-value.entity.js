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
exports.ListingAttributeValue = void 0;
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const entities_1 = require("../../category/entities");
const listing_entity_1 = require("./listing.entity");
let ListingAttributeValue = class ListingAttributeValue extends uuid_base_entity_1.UuidBaseEntity {
    listingId;
    listing;
    attributeId;
    attribute;
    optionId;
    option;
    valueText;
    valueNumber;
    valueBoolean;
    valueJson;
};
exports.ListingAttributeValue = ListingAttributeValue;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ListingAttributeValue.prototype, "listingId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => listing_entity_1.Listing, (listing) => listing.attributes, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'listingId' }),
    __metadata("design:type", listing_entity_1.Listing)
], ListingAttributeValue.prototype, "listing", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ListingAttributeValue.prototype, "attributeId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.CategoryAttribute, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'attributeId' }),
    __metadata("design:type", entities_1.CategoryAttribute)
], ListingAttributeValue.prototype, "attribute", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "optionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.AttributeOption, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'optionId' }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "option", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "valueText", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 18, scale: 3, nullable: true }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "valueNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', nullable: true }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "valueBoolean", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], ListingAttributeValue.prototype, "valueJson", void 0);
exports.ListingAttributeValue = ListingAttributeValue = __decorate([
    (0, typeorm_1.Entity)('listing_attribute_values'),
    (0, typeorm_1.Index)(['listingId', 'attributeId'], { unique: true })
], ListingAttributeValue);
//# sourceMappingURL=listing-attribute-value.entity.js.map