"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const entities_1 = require("./entities");
const user_entity_1 = require("../users/entities/user.entity");
const auth_controller_1 = require("./auth.controller");
const admin_auth_controller_1 = require("./admin-auth.controller");
const auth_service_1 = require("./auth.service");
const auth_guard_1 = require("../../common/guards/auth.guard");
const temp_token_auth_guard_1 = require("./guards/temp-token-auth.guard");
const users_module_1 = require("../users/users.module");
const sms_module_1 = require("../sms/sms.module");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            sms_module_1.SmsModule,
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, entities_1.Otp, entities_1.RefreshToken, entities_1.UserLoginLog]),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => ({
                    secret: config.get('JWT_SECRET') ?? 'your-secret-key',
                    signOptions: { expiresIn: '1h' },
                }),
                inject: [config_1.ConfigService],
            }),
        ],
        controllers: [auth_controller_1.AuthController, admin_auth_controller_1.AdminAuthController],
        providers: [auth_service_1.AuthService, auth_guard_1.AuthGuard, auth_guard_1.OptionalAuthGuard, temp_token_auth_guard_1.TempTokenAuthGuard],
        exports: [
            typeorm_1.TypeOrmModule,
            jwt_1.JwtModule,
            auth_service_1.AuthService,
            auth_guard_1.AuthGuard,
            auth_guard_1.OptionalAuthGuard,
            temp_token_auth_guard_1.TempTokenAuthGuard,
        ],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map