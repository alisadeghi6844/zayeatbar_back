import { SetMetadata } from '@nestjs/common';
import {
  SWAGGER_RESPONSE_METADATA,
  SwaggerResponseMetadata,
} from '../interceptors/swagger-response.interceptor';

export const SwaggerResponse = (metadata: SwaggerResponseMetadata) =>
  SetMetadata(SWAGGER_RESPONSE_METADATA, metadata);
