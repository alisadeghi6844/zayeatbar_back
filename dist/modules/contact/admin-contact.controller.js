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
exports.AdminContactController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_only_decorator_1 = require("../../common/decorators/admin-only.decorator");
const contact_service_1 = require("./contact.service");
const dto_1 = require("./dto");
let AdminContactController = class AdminContactController {
    constructor(contactService) {
        this.contactService = contactService;
    }
    findAll(query) {
        return this.contactService.findAllForAdmin(query);
    }
};
exports.AdminContactController = AdminContactController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List contact-us messages (admin)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.AdminContactMessagesQueryDto]),
    __metadata("design:returntype", void 0)
], AdminContactController.prototype, "findAll", null);
exports.AdminContactController = AdminContactController = __decorate([
    (0, swagger_1.ApiTags)('admin-contact'),
    (0, common_1.Controller)('admin/contact'),
    (0, admin_only_decorator_1.AdminOnly)(),
    __metadata("design:paramtypes", [contact_service_1.ContactService])
], AdminContactController);
//# sourceMappingURL=admin-contact.controller.js.map