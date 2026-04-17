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
exports.SwaggerSchemas = void 0;
exports.createPaginatedResponseSchema = createPaginatedResponseSchema;
exports.createSuccessResponseSchema = createSuccessResponseSchema;
exports.createErrorResponseSchema = createErrorResponseSchema;
const swagger_1 = require("@nestjs/swagger");
const pagination_dto_1 = require("../dto/pagination.dto");
function createPaginatedResponseSchema(itemType) {
    class PaginatedResponse {
        data;
        meta;
    }
    __decorate([
        (0, swagger_1.ApiProperty)({
            type: [itemType],
            description: 'Array of items',
        }),
        __metadata("design:type", Array)
    ], PaginatedResponse.prototype, "data", void 0);
    __decorate([
        (0, swagger_1.ApiProperty)({
            type: pagination_dto_1.PaginationMetaDto,
            description: 'Pagination metadata',
        }),
        __metadata("design:type", pagination_dto_1.PaginationMetaDto)
    ], PaginatedResponse.prototype, "meta", void 0);
    Object.defineProperty(PaginatedResponse, 'name', {
        value: `Paginated${itemType.name}Response`,
    });
    return PaginatedResponse;
}
function createSuccessResponseSchema(itemType, description = 'Successful response') {
    const properties = {
        success: {
            type: 'boolean',
            example: true,
            description: 'Operation success status',
        },
        message: {
            type: 'string',
            example: 'Operation completed successfully',
            description: 'Response message',
        },
        timestamp: {
            type: 'string',
            format: 'date-time',
            example: '2024-01-01T00:00:00.000Z',
            description: 'Response timestamp',
        },
    };
    if (itemType) {
        properties.data = {
            $ref: (0, swagger_1.getSchemaPath)(itemType),
            description: 'Response data',
        };
    }
    return {
        type: 'object',
        description,
        properties,
    };
}
function createErrorResponseSchema(statusCode, message) {
    return {
        type: 'object',
        properties: {
            success: {
                type: 'boolean',
                example: false,
                description: 'Operation success status',
            },
            statusCode: {
                type: 'number',
                example: statusCode,
                description: 'HTTP status code',
            },
            message: {
                type: 'string',
                example: message,
                description: 'Error message',
            },
            timestamp: {
                type: 'string',
                format: 'date-time',
                example: '2024-01-01T00:00:00.000Z',
                description: 'Error timestamp',
            },
            path: {
                type: 'string',
                example: '/api/endpoint',
                description: 'Request path',
            },
        },
    };
}
exports.SwaggerSchemas = {
    ValidationError: createErrorResponseSchema(400, 'Validation failed'),
    Unauthorized: createErrorResponseSchema(401, 'Unauthorized'),
    Forbidden: createErrorResponseSchema(403, 'Forbidden'),
    NotFound: createErrorResponseSchema(404, 'Resource not found'),
    InternalServerError: createErrorResponseSchema(500, 'Internal server error'),
};
//# sourceMappingURL=swagger.utils.js.map