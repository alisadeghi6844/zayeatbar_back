"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const express_1 = require("express");
const path_1 = require("path");
const express = __importStar(require("express"));
const app_module_1 = require("./app.module");
const common_2 = require("./common");
const swagger_config_1 = require("./config/swagger.config");
const client_ip_util_1 = require("./common/utils/client-ip.util");
const API_RATE_LIMIT_WINDOW_MS = 2 * 60_000;
const API_RATE_LIMIT_MAX_REQUESTS = 500;
const apiRateLimitStore = new Map();
function globalApiRateLimit(req, res, next) {
    if (!req.path.startsWith('/api')) {
        next();
        return;
    }
    const now = Date.now();
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    const entry = apiRateLimitStore.get(clientKey);
    if (!entry || entry.resetAt <= now) {
        apiRateLimitStore.set(clientKey, {
            count: 1,
            resetAt: now + API_RATE_LIMIT_WINDOW_MS,
        });
        return next();
    }
    entry.count += 1;
    if (entry.count > API_RATE_LIMIT_MAX_REQUESTS) {
        res.status(429).json({
            statusCode: 429,
            message: 'Too many requests',
            error: 'Too Many Requests',
        });
        return;
    }
    next();
}
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of apiRateLimitStore.entries()) {
        if (entry.resetAt <= now) {
            apiRateLimitStore.delete(key);
        }
    }
}, 30_000).unref();
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    (0, client_ip_util_1.configureExpressTrustProxy)(app.getHttpAdapter().getInstance());
    app.use(globalApiRateLimit);
    app.use((0, express_1.json)({ limit: '400kb' }));
    app.use((0, express_1.urlencoded)({ extended: true, limit: '400kb' }));
    app.use('/uploads', express.static((0, path_1.join)(process.cwd(), 'uploads')));
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('app.port') || 4000;
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalFilters(new common_2.HttpExceptionFilter());
    app.useGlobalInterceptors(new common_2.ResponseInterceptor(app.get(core_1.Reflector)));
    app.setGlobalPrefix('api');
    app.enableCors({
        origin: true,
        credentials: true,
    });
    (0, swagger_config_1.setupSwagger)(app);
    await app.listen(port, '0.0.0.0');
    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map