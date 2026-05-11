"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiIdParam = exports.ApiPaginationQuery = exports.ApiEndpoint = exports.ApiAuth = exports.ApiErrorResponses = exports.ApiCreatedResponse = exports.ApiSuccessResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ApiSuccessResponse = (description, type) => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiResponse)({
        status: 200,
        description,
        type,
    }));
};
exports.ApiSuccessResponse = ApiSuccessResponse;
const ApiCreatedResponse = (description, type) => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiResponse)({
        status: 201,
        description,
        type,
    }));
};
exports.ApiCreatedResponse = ApiCreatedResponse;
const ApiErrorResponses = () => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Bad Request - Invalid input data',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 400 },
                message: { type: 'string', example: 'Validation failed' },
                error: { type: 'string', example: 'Bad Request' },
            },
        },
    }), (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Unauthorized - Authentication required',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 401 },
                message: { type: 'string', example: 'Unauthorized' },
            },
        },
    }), (0, swagger_1.ApiResponse)({
        status: 403,
        description: 'Forbidden - Insufficient permissions',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 403 },
                message: { type: 'string', example: 'Forbidden resource' },
            },
        },
    }), (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Not Found - Resource not found',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 404 },
                message: { type: 'string', example: 'Resource not found' },
            },
        },
    }), (0, swagger_1.ApiResponse)({
        status: 500,
        description: 'Internal Server Error',
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: 500 },
                message: { type: 'string', example: 'Internal server error' },
            },
        },
    }));
};
exports.ApiErrorResponses = ApiErrorResponses;
const ApiAuth = () => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiBearerAuth)('JWT-auth'));
};
exports.ApiAuth = ApiAuth;
const ApiEndpoint = (summary, description, tags) => {
    const decorators = [
        (0, swagger_1.ApiOperation)({ summary, description }),
        (0, exports.ApiErrorResponses)(),
    ];
    if (tags) {
        decorators.push((0, swagger_1.ApiTags)(...tags));
    }
    return (0, common_1.applyDecorators)(...decorators);
};
exports.ApiEndpoint = ApiEndpoint;
const ApiPaginationQuery = () => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiQuery)({
        name: 'page',
        required: false,
        type: Number,
        description: 'Page number (default: 1)',
        example: 1,
    }), (0, swagger_1.ApiQuery)({
        name: 'limit',
        required: false,
        type: Number,
        description: 'Items per page (default: 10)',
        example: 10,
    }));
};
exports.ApiPaginationQuery = ApiPaginationQuery;
const ApiIdParam = (name = 'id', description) => {
    return (0, swagger_1.ApiParam)({
        name,
        type: 'string',
        description: description || `${name} identifier`,
        example: '123e4567-e89b-12d3-a456-426614174000',
    });
};
exports.ApiIdParam = ApiIdParam;
//# sourceMappingURL=swagger.decorators.js.map