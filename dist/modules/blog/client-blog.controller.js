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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientBlogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const blog_service_1 = require("./blog.service");
const dto_1 = require("./dto");
let ClientBlogController = class ClientBlogController {
    constructor(blogService) {
        this.blogService = blogService;
    }
    categories(query) {
        return this.blogService.findPublicCategories(query);
    }
    posts(query) {
        return this.blogService.findPublicPosts(query);
    }
    postById(id) {
        return this.blogService.findPublicPostById(id);
    }
    relatedPosts(id, query) {
        return this.blogService.findPublicRelatedPosts(id, query);
    }
    categoryById(id) {
        return this.blogService.findCategoryById(id);
    }
};
exports.ClientBlogController = ClientBlogController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Public list of active blog categories' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.BlogCategoriesQueryDto]),
    __metadata("design:returntype", void 0)
], ClientBlogController.prototype, "categories", null);
__decorate([
    (0, common_1.Get)('posts'),
    (0, swagger_1.ApiOperation)({ summary: 'Public list of published blog posts' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.BlogPostsQueryDto]),
    __metadata("design:returntype", void 0)
], ClientBlogController.prototype, "posts", null);
__decorate([
    (0, common_1.Get)('posts/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Public single blog post by id' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientBlogController.prototype, "postById", null);
__decorate([
    (0, common_1.Get)('posts/:id/related'),
    (0, swagger_1.ApiOperation)({ summary: 'Public related blog posts for a post id' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.BlogPostsQueryDto]),
    __metadata("design:returntype", void 0)
], ClientBlogController.prototype, "relatedPosts", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Public single category by id' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientBlogController.prototype, "categoryById", null);
exports.ClientBlogController = ClientBlogController = __decorate([
    (0, swagger_1.ApiTags)('client-blog'),
    (0, common_1.Controller)('client/blog'),
    __metadata("design:paramtypes", [blog_service_1.BlogService])
], ClientBlogController);
//# sourceMappingURL=client-blog.controller.js.map