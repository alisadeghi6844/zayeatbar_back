import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

export const ApiSuccessResponse = (
  description: string,
  type?: Type<any> | Function | [Function] | string,
) => {
  return applyDecorators(
    ApiResponse({
      status: 200,
      description,
      type,
    }),
  );
};

export const ApiCreatedResponse = (
  description: string,
  type?: Type<any> | Function | [Function] | string,
) => {
  return applyDecorators(
    ApiResponse({
      status: 201,
      description,
      type,
    }),
  );
};

export const ApiErrorResponses = () => {
  return applyDecorators(
    ApiResponse({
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
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Authentication required',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 401 },
          message: { type: 'string', example: 'Unauthorized' },
        },
      },
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Insufficient permissions',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 403 },
          message: { type: 'string', example: 'Forbidden resource' },
        },
      },
    }),
    ApiResponse({
      status: 404,
      description: 'Not Found - Resource not found',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 404 },
          message: { type: 'string', example: 'Resource not found' },
        },
      },
    }),
    ApiResponse({
      status: 500,
      description: 'Internal Server Error',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 500 },
          message: { type: 'string', example: 'Internal server error' },
        },
      },
    }),
  );
};

export const ApiAuth = () => {
  return applyDecorators(ApiBearerAuth('JWT-auth'));
};

export const ApiEndpoint = (
  summary: string,
  description?: string,
  tags?: string[],
) => {
  const decorators = [
    ApiOperation({ summary, description }),
    ApiErrorResponses(),
  ];

  if (tags) {
    decorators.push(ApiTags(...tags));
  }

  return applyDecorators(...decorators);
};

export const ApiPaginationQuery = () => {
  return applyDecorators(
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      description: 'Page number (default: 1)',
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      description: 'Items per page (default: 10)',
      example: 10,
    }),
  );
};

export const ApiIdParam = (name: string = 'id', description?: string) => {
  return ApiParam({
    name,
    type: 'string',
    description: description || `${name} identifier`,
    example: '123e4567-e89b-12d3-a456-426614174000',
  });
};
