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
exports.AdminBlogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const blog_service_1 = require("./blog.service");
const dto_1 = require("./dto");
const files_service_1 = require("../files/files.service");
let AdminBlogController = class AdminBlogController {
    constructor(blogService, filesService) {
        this.blogService = blogService;
        this.filesService = filesService;
    }
    createCategory(dto) {
        return this.blogService.createCategory(dto);
    }
    listCategories(query) {
        return this.blogService.findAdminCategories(query);
    }
    getCategory(id) {
        return this.blogService.findCategoryById(id);
    }
    updateCategory(id, dto) {
        return this.blogService.updateCategory(id, dto);
    }
    async deleteCategory(id) {
        await this.blogService.removeCategory(id);
        return { success: true };
    }
    async createPost(req, dto, coverImage) {
        if (coverImage?.buffer) {
            const stored = await this.filesService.saveUpload(coverImage, 'blog');
            dto.coverImageFileId = stored.id;
        }
        return this.blogService.createPost(dto, req.user?.id);
    }
    listPosts(query) {
        return this.blogService.findAdminPosts(query);
    }
    getPost(id) {
        return this.blogService.findPostById(id);
    }
    async updatePost(req, id, dto, coverImage) {
        if (coverImage?.buffer) {
            const stored = await this.filesService.saveUpload(coverImage, 'blog');
            dto.coverImageFileId = stored.id;
        }
        return this.blogService.updatePost(id, dto, req.user?.id);
    }
    publish(id) {
        return this.blogService.publishPost(id);
    }
    unpublish(id) {
        return this.blogService.unpublishPost(id);
    }
    async deletePost(id) {
        await this.blogService.removePost(id);
        return { success: true };
    }
};
exports.AdminBlogController = AdminBlogController;
__decorate([
    (0, common_1.Post)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Create blog category' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateBlogCategoryDto]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Admin list blog categories' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.BlogCategoriesQueryDto]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get single blog category' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "getCategory", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update blog category' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateBlogCategoryDto]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete blog category' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminBlogController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Post)('posts'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('coverImage')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: dto_1.CreateBlogPostDto }),
    (0, swagger_1.ApiOperation)({ summary: 'Create blog post' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.CreateBlogPostDto, Object]),
    __metadata("design:returntype", Promise)
], AdminBlogController.prototype, "createPost", null);
__decorate([
    (0, common_1.Get)('posts'),
    (0, swagger_1.ApiOperation)({ summary: 'Admin list blog posts' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.BlogPostsQueryDto]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "listPosts", null);
__decorate([
    (0, common_1.Get)('posts/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get single blog post by id' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "getPost", null);
__decorate([
    (0, common_1.Patch)('posts/:id'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('coverImage')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: dto_1.UpdateBlogPostDto }),
    (0, swagger_1.ApiOperation)({ summary: 'Update blog post' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.UpdateBlogPostDto, Object]),
    __metadata("design:returntype", Promise)
], AdminBlogController.prototype, "updatePost", null);
__decorate([
    (0, common_1.Patch)('posts/:id/publish'),
    (0, swagger_1.ApiOperation)({ summary: 'Publish blog post' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "publish", null);
__decorate([
    (0, common_1.Patch)('posts/:id/unpublish'),
    (0, swagger_1.ApiOperation)({ summary: 'Unpublish blog post (back to draft)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminBlogController.prototype, "unpublish", null);
__decorate([
    (0, common_1.Delete)('posts/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete blog post' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminBlogController.prototype, "deletePost", null);
exports.AdminBlogController = AdminBlogController = __decorate([
    (0, swagger_1.ApiTags)('admin-blog'),
    (0, common_1.Controller)('admin/blog'),
    (0, admin_only_decorator_1.AdminOnly)(),
    __metadata("design:paramtypes", [blog_service_1.BlogService,
        files_service_1.FilesService])
], AdminBlogController);
//# sourceMappingURL=admin-blog.controller.js.map