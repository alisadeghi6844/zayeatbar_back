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
exports.BlogCategory = void 0;
const typeorm_1 = require("typeorm");
const uuid_base_entity_1 = require("../../../common/entities/uuid-base.entity");
const blog_post_entity_1 = require("./blog-post.entity");
let BlogCategory = class BlogCategory extends uuid_base_entity_1.UuidBaseEntity {
};
exports.BlogCategory = BlogCategory;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 180 }),
    __metadata("design:type", String)
], BlogCategory.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 220, unique: true }),
    __metadata("design:type", String)
], BlogCategory.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], BlogCategory.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], BlogCategory.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 180, nullable: true }),
    __metadata("design:type", String)
], BlogCategory.prototype, "seoTitle", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 320, nullable: true }),
    __metadata("design:type", String)
], BlogCategory.prototype, "seoDescription", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], BlogCategory.prototype, "seoTags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], BlogCategory.prototype, "parentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => BlogCategory, (item) => item.children, {
        nullable: true,
        onDelete: 'RESTRICT',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'parentId' }),
    __metadata("design:type", BlogCategory)
], BlogCategory.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => BlogCategory, (item) => item.parent),
    __metadata("design:type", Array)
], BlogCategory.prototype, "children", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => blog_post_entity_1.BlogPost, (post) => post.category),
    __metadata("design:type", Array)
], BlogCategory.prototype, "posts", void 0);
exports.BlogCategory = BlogCategory = __decorate([
    (0, typeorm_1.Entity)('blog_categories'),
    (0, typeorm_1.Index)(['slug'], { unique: true }),
    (0, typeorm_1.Index)(['isActive']),
    (0, typeorm_1.Index)(['parentId'])
], BlogCategory);
//# sourceMappingURL=blog-category.entity.js.map