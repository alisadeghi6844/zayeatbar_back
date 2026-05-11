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
exports.BlogPost = void 0;
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const enums_1 = require("../../../common/enums");
const blog_category_entity_1 = require("./blog-category.entity");
const entities_1 = require("../../files/entities");
const user_entity_1 = require("../../users/entities/user.entity");
let BlogPost = class BlogPost extends uuid_base_entity_1.UuidBaseEntity {
};
exports.BlogPost = BlogPost;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 220 }),
    __metadata("design:type", String)
], BlogPost.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 220, nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "subtitle", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 260, unique: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "excerpt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], BlogPost.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], BlogPost.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => blog_category_entity_1.BlogCategory, (category) => category.posts, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'categoryId' }),
    __metadata("design:type", blog_category_entity_1.BlogCategory)
], BlogPost.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.BlogPostStatus, default: enums_1.BlogPostStatus.DRAFT }),
    __metadata("design:type", String)
], BlogPost.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], BlogPost.prototype, "isFeatured", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "coverImageFileId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entities_1.StoredFile, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'coverImageFileId' }),
    __metadata("design:type", entities_1.StoredFile)
], BlogPost.prototype, "coverImageFile", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], BlogPost.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 180, nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "seoTitle", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 320, nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "seoDescription", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], BlogPost.prototype, "seoTags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], BlogPost.prototype, "authorAdminId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'authorAdminId' }),
    __metadata("design:type", user_entity_1.User)
], BlogPost.prototype, "authorAdmin", void 0);
exports.BlogPost = BlogPost = __decorate([
    (0, typeorm_1.Entity)('blog_posts'),
    (0, typeorm_1.Index)(['slug'], { unique: true }),
    (0, typeorm_1.Index)(['status', 'publishedAt']),
    (0, typeorm_1.Index)(['categoryId']),
    (0, typeorm_1.Index)(['isFeatured'])
], BlogPost);
//# sourceMappingURL=blog-post.entity.js.map