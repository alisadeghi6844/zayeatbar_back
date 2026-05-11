"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminOnly = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_guard_1 = require("../guards/auth.guard");
const admin_guard_1 = require("../guards/admin.guard");
const AdminOnly = () => (0, common_1.applyDecorators)((0, common_1.UseGuards)(auth_guard_1.AuthGuard, admin_guard_1.AdminGuard), (0, swagger_1.ApiBearerAuth)(), (0, swagger_1.ApiForbiddenResponse)({ description: 'Admin access required' }));
exports.AdminOnly = AdminOnly;
//# sourceMappingURL=admin-only.decorator.js.map