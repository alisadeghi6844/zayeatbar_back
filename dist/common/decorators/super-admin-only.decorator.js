"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminOnly = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_guard_1 = require("../guards/auth.guard");
const super_admin_guard_1 = require("../guards/super-admin.guard");
const SuperAdminOnly = () => (0, common_1.applyDecorators)((0, common_1.UseGuards)(auth_guard_1.AuthGuard, super_admin_guard_1.SuperAdminGuard), (0, swagger_1.ApiBearerAuth)(), (0, swagger_1.ApiForbiddenResponse)({ description: 'Super admin access required' }));
exports.SuperAdminOnly = SuperAdminOnly;
//# sourceMappingURL=super-admin-only.decorator.js.map