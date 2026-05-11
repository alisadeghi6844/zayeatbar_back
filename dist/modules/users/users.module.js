"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("./users.service");
const users_controller_1 = require("./users.controller");
const user_entity_1 = require("./entities/user.entity");
const auth_guard_1 = require("../../common/guards/auth.guard");
const entities_1 = require("../files/entities");
const feature_plan_entity_1 = require("../billing/feature/entities/feature-plan.entity");
const user_feature_entity_1 = require("../billing/feature/entities/user-feature.entity");
const subscription_plan_entity_1 = require("../billing/subscription/entities/subscription-plan.entity");
const user_subscription_entity_1 = require("../billing/subscription/entities/user-subscription.entity");
const category_module_1 = require("../category/category.module");
const category_entity_1 = require("../category/entities/category.entity");
const location_module_1 = require("../location/location.module");
let UsersModule = class UsersModule {
};
exports.UsersModule = UsersModule;
exports.UsersModule = UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                entities_1.StoredFile,
                subscription_plan_entity_1.SubscriptionPlan,
                feature_plan_entity_1.FeaturePlan,
                user_subscription_entity_1.UserSubscription,
                user_feature_entity_1.UserFeature,
                category_entity_1.Category,
            ]),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: (config) => ({
                    secret: config.get('JWT_SECRET') ?? 'your-secret-key',
                }),
                inject: [config_1.ConfigService],
            }),
            category_module_1.CategoryModule,
            location_module_1.LocationModule,
        ],
        controllers: [users_controller_1.UsersController],
        providers: [users_service_1.UsersService, auth_guard_1.AuthGuard],
        exports: [users_service_1.UsersService, typeorm_1.TypeOrmModule],
    })
], UsersModule);
//# sourceMappingURL=users.module.js.map