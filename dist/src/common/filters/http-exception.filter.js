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
exports.HttpExceptionFilter = exports.ErrorResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
class ErrorResponse {
    success;
    statusCode;
    timestamp;
    path;
    method;
    message;
    errors;
}
exports.ErrorResponse = ErrorResponse;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Success status', example: false }),
    __metadata("design:type", Boolean)
], ErrorResponse.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'HTTP status code', example: 400 }),
    __metadata("design:type", Number)
], ErrorResponse.prototype, "statusCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Error timestamp',
        example: '2024-01-01T00:00:00.000Z',
    }),
    __metadata("design:type", String)
], ErrorResponse.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Request path', example: '/api/users' }),
    __metadata("design:type", String)
], ErrorResponse.prototype, "path", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'HTTP method', example: 'GET' }),
    __metadata("design:type", String)
], ErrorResponse.prototype, "method", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Error message', example: 'Bad Request' }),
    __metadata("design:type", String)
], ErrorResponse.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Validation errors',
        required: false,
        type: [String],
    }),
    __metadata("design:type", Array)
], ErrorResponse.prototype, "errors", void 0);
let HttpExceptionFilter = class HttpExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        const message = typeof exceptionResponse === 'string'
            ? exceptionResponse
            : exceptionResponse?.message || exception.message;
        const errorResponse = {
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message: Array.isArray(message) ? message[0] : message,
        };
        if (typeof exceptionResponse === 'object' &&
            exceptionResponse?.message) {
            const messages = exceptionResponse.message;
            if (Array.isArray(messages)) {
                errorResponse.errors = messages;
            }
        }
        response.status(status).json(errorResponse);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = __decorate([
    (0, common_1.Catch)(common_1.HttpException)
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map