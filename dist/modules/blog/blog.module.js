"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const entities_1 = require("./entities");
const blog_service_1 = require("./blog.service");
const admin_blog_controller_1 = require("./admin-blog.controller");
const client_blog_controller_1 = require("./client-blog.controller");
const auth_module_1 = require("../auth/auth.module");
const files_module_1 = require("../files/files.module");
const admin_guard_1 = require("../../common/guards/admin.guard");
let BlogModule = class BlogModule {
};
exports.BlogModule = BlogModule;
exports.BlogModule = BlogModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([entities_1.BlogCategory, entities_1.BlogPost]), auth_module_1.AuthModule, files_module_1.FilesModule],
        providers: [blog_service_1.BlogService, admin_guard_1.AdminGuard],
        controllers: [admin_blog_controller_1.AdminBlogController, client_blog_controller_1.ClientBlogController],
        exports: [typeorm_1.TypeOrmModule, blog_service_1.BlogService],
    })
], BlogModule);
//# sourceMappingURL=blog.module.js.map