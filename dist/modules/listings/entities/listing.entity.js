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
exports.Listing = void 0;
const typeorm_1 = require("typeorm");
const numeric_string_util_1 = require("../../../common/utils/numeric-string.util");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../common/enums");
const user_entity_1 = require("../../users/entities/user.entity");
const entities_1 = require("../../category/entities");
const listing_media_entity_1 = require("./listing-media.entity");
const listing_attribute_value_entity_1 = require("./listing-attribute-value.entity");
const listingQuantityTransformer = {
    to: (value) => value === null || value === undefined ? value : (0, numeric_string_util_1.normalizeNumericScaleString)(String(value)),
    from: (value) => value === null || value === undefined ? value : (0, numeric_string_util_1.normalizeNumericScaleString)(String(value)),
};
let Listing = class Listing extends uuid_base_entity_1.UuidBaseEntity {
};
exports.Listing = Listing;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 180 }),
    __metadata("design:type", String)
], Listing.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ListingType }),
    __metadata("design:type", String)
], Listing.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ListingStatus, default: enums_1.ListingStatus.PENDING }),
    __metadata("design:type", String)
], Listing.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'ownerId' }),
    __metadata("design:type", user_entity_1.User)
], Listing.prototype, "owner", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "contactPhone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "companyName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], Listing.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.Category, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'categoryId' }),
    __metadata("design:type", entities_1.Category)
], Listing.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'numeric',
        precision: 18,
        scale: 3,
        transformer: listingQuantityTransformer,
    }),
    __metadata("design:type", String)
], Listing.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.ListingQuantityUnit,
        enumName: 'listings_unit_enum',
        default: enums_1.ListingQuantityUnit.TON,
    }),
    __metadata("design:type", String)
], Listing.prototype, "unit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "province", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ListingPriceType }),
    __metadata("design:type", String)
], Listing.prototype, "priceType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', nullable: true }),
    __metadata("design:type", Number)
], Listing.prototype, "priceAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ListingPriceUnit, nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "priceUnit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 8, default: 'IRR' }),
    __metadata("design:type", String)
], Listing.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Listing.prototype, "isFeatured", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Listing.prototype, "showOnHomePage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Listing.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Listing.prototype, "viewsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Listing.prototype, "contactsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Listing.prototype, "sortScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Listing.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Listing.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "rejectReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Listing.prototype, "reviewedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Listing.prototype, "reviewedByAdminId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'reviewedByAdminId' }),
    __metadata("design:type", user_entity_1.User)
], Listing.prototype, "reviewedByAdmin", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => listing_media_entity_1.ListingMedia, (media) => media.listing, { cascade: true }),
    __metadata("design:type", Array)
], Listing.prototype, "media", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => listing_attribute_value_entity_1.ListingAttributeValue, (value) => value.listing, {
        cascade: true,
    }),
    __metadata("design:type", Array)
], Listing.prototype, "attributes", void 0);
exports.Listing = Listing = __decorate([
    (0, typeorm_1.Entity)('listings'),
    (0, typeorm_1.Index)(['type', 'status']),
    (0, typeorm_1.Index)(['categoryId']),
    (0, typeorm_1.Index)(['city', 'province']),
    (0, typeorm_1.Index)(['createdAt'])
], Listing);
//# sourceMappingURL=listing.entity.js.map