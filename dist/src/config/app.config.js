"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('app', () => ({
    port: parseInt(process.env.PORT || '4000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'default-secret',
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '10d',
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '16d',
}));
//# sourceMappingURL=app.config.js.map