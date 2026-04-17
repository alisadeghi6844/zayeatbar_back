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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwaggerAuthMiddleware = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let SwaggerAuthMiddleware = class SwaggerAuthMiddleware {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    use(req, res, next) {
        const nodeEnv = this.configService.get('app.nodeEnv');
        if (nodeEnv === 'production') {
            const auth = req.headers.authorization;
            if (!auth) {
                res.setHeader('WWW-Authenticate', 'Basic realm="Swagger Documentation"');
                res.status(401).send('Authentication required');
                return;
            }
            const credentials = Buffer.from(auth.split(' ')[1], 'base64')
                .toString()
                .split(':');
            const username = credentials[0];
            const password = credentials[1];
            const swaggerUser = this.configService.get('swagger.username', 'admin');
            const swaggerPass = this.configService.get('swagger.password', 'admin123');
            if (username !== swaggerUser || password !== swaggerPass) {
                res.status(401).send('Invalid credentials');
                return;
            }
        }
        next();
    }
};
exports.SwaggerAuthMiddleware = SwaggerAuthMiddleware;
exports.SwaggerAuthMiddleware = SwaggerAuthMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SwaggerAuthMiddleware);
//# sourceMappingURL=swagger-auth.middleware.js.map