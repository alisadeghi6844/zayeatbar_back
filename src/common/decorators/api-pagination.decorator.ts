import { applyDecorators } from '@nestjs/common';

export function ApiPagination() {
  return applyDecorators();
  // This decorator can be extended with Swagger documentation when needed
}
