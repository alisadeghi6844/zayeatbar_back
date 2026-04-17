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
exports.ListingMedia = void 0;
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../common/enums");
const entities_1 = require("../../files/entities");
const listing_entity_1 = require("./listing.entity");
let ListingMedia = class ListingMedia extends uuid_base_entity_1.UuidBaseEntity {
    listingId;
    listing;
    fileId;
    file;
    mediaType;
    isPrimary;
    order;
};
exports.ListingMedia = ListingMedia;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ListingMedia.prototype, "listingId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => listing_entity_1.Listing, (listing) => listing.media, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'listingId' }),
    __metadata("design:type", listing_entity_1.Listing)
], ListingMedia.prototype, "listing", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], ListingMedia.prototype, "fileId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.StoredFile, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'fileId' }),
    __metadata("design:type", entities_1.StoredFile)
], ListingMedia.prototype, "file", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.ListingMediaType }),
    __metadata("design:type", String)
], ListingMedia.prototype, "mediaType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ListingMedia.prototype, "isPrimary", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], ListingMedia.prototype, "order", void 0);
exports.ListingMedia = ListingMedia = __decorate([
    (0, typeorm_1.Entity)('listing_media'),
    (0, typeorm_1.Index)(['listingId', 'order']),
    (0, typeorm_1.Index)('UQ_listing_media_primary_per_listing', ['listingId'], {
        unique: true,
        where: '"isPrimary" = true',
    })
], ListingMedia);
//# sourceMappingURL=listing-media.entity.js.map