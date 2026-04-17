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
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../users/entities");
const enums_1 = require("../../common/enums");
const iranian_phone_util_1 = require("../../common/utils/iranian-phone.util");
let SeedService = SeedService_1 = class SeedService {
    userRepository;
    logger = new common_1.Logger(SeedService_1.name);
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async onModuleInit() {
        await this.seedAdmin();
    }
    async seedAdmin() {
        const rawPhone = '09935166911';
        const phone = (0, iranian_phone_util_1.normalizeIranianMobile)(rawPhone) ?? rawPhone;
        const existing = await this.userRepository.findOne({ where: { phone } });
        if (existing) {
            if (existing.systemRole !== enums_1.SystemRole.ADMIN) {
                await this.userRepository.update(existing.id, {
                    systemRole: enums_1.SystemRole.ADMIN,
                });
                this.logger.log(`Admin role assigned to existing user phone=${phone}`);
            }
            return;
        }
        await this.userRepository.save(this.userRepository.create({
            phone,
            firstName: 'علی',
            lastName: 'صادقی',
            systemRole: enums_1.SystemRole.ADMIN,
            userType: enums_1.UserType.INDIVIDUAL,
            isVerified: true,
        }));
        this.logger.log(`Admin user created phone=${phone}`);
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SeedService);
//# sourceMappingURL=seed.service.js.map