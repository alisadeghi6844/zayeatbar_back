"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwaggerResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_response_interceptor_1 = require("../interceptors/swagger-response.interceptor");
const SwaggerResponse = (metadata) => (0, common_1.SetMetadata)(swagger_response_interceptor_1.SWAGGER_RESPONSE_METADATA, metadata);
exports.SwaggerResponse = SwaggerResponse;
//# sourceMappingURL=swagger-response.decorator.js.map