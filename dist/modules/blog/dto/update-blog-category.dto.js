"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateBlogCategoryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_blog_category_dto_1 = require("./create-blog-category.dto");
class UpdateBlogCategoryDto extends (0, swagger_1.PartialType)(create_blog_category_dto_1.CreateBlogCategoryDto) {
}
exports.UpdateBlogCategoryDto = UpdateBlogCategoryDto;
//# sourceMappingURL=update-blog-category.dto.js.map