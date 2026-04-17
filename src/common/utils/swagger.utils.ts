import { Type } from '@nestjs/common';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { PaginatedResponseDto, PaginationMetaDto } from '../dto/pagination.dto';

export function createPaginatedResponseSchema<T>(itemType: Type<T>): any {
  class PaginatedResponse {
    @ApiProperty({
      type: [itemType],
      description: 'Array of items',
    })
    data: T[];

    @ApiProperty({
      type: PaginationMetaDto,
      description: 'Pagination metadata',
    })
    meta: PaginationMetaDto;
  }

  Object.defineProperty(PaginatedResponse, 'name', {
    value: `Paginated${itemType.name}Response`,
  });

  return PaginatedResponse;
}

export function createSuccessResponseSchema<T>(
  itemType?: Type<T>,
  description: string = 'Successful response',
): any {
  const properties: any = {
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
      $ref: getSchemaPath(itemType),
      description: 'Response data',
    };
  }

  return {
    type: 'object',
    description,
    properties,
  };
}

export function createErrorResponseSchema(
  statusCode: number,
  message: string,
): any {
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

export const SwaggerSchemas = {
  ValidationError: createErrorResponseSchema(400, 'Validation failed'),
  Unauthorized: createErrorResponseSchema(401, 'Unauthorized'),
  Forbidden: createErrorResponseSchema(403, 'Forbidden'),
  NotFound: createErrorResponseSchema(404, 'Resource not found'),
  InternalServerError: createErrorResponseSchema(500, 'Internal server error'),
};
