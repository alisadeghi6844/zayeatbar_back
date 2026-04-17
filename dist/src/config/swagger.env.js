"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerConfig = void 0;
const swaggerConfig = () => ({
    swagger: {
        enabled: process.env.SWAGGER_ENABLED !== 'false',
        title: process.env.SWAGGER_TITLE || 'ZayeatBar API',
        description: process.env.SWAGGER_DESCRIPTION ||
            'API documentation for ZayeatBar application',
        version: process.env.SWAGGER_VERSION || '1.0.0',
        path: process.env.SWAGGER_PATH || 'api/docs',
    },
});
exports.swaggerConfig = swaggerConfig;
//# sourceMappingURL=swagger.env.js.map