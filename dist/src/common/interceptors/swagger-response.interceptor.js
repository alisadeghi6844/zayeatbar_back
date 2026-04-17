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
exports.SwaggerResponseInterceptor = exports.SWAGGER_RESPONSE_METADATA = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const core_1 = require("@nestjs/core");
exports.SWAGGER_RESPONSE_METADATA = 'swagger_response_metadata';
let SwaggerResponseInterceptor = class SwaggerResponseInterceptor {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    intercept(context, next) {
        const metadata = this.reflector.get(exports.SWAGGER_RESPONSE_METADATA, context.getHandler());
        return next.handle().pipe((0, operators_1.map)((data) => {
            if (!metadata?.wrapData) {
                return data;
            }
            return {
                success: true,
                message: metadata.message || 'Operation completed successfully',
                data,
                timestamp: new Date().toISOString(),
            };
        }));
    }
};
exports.SwaggerResponseInterceptor = SwaggerResponseInterceptor;
exports.SwaggerResponseInterceptor = SwaggerResponseInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], SwaggerResponseInterceptor);
//# sourceMappingURL=swagger-response.interceptor.js.map