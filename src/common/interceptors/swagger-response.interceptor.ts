import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';

export const SWAGGER_RESPONSE_METADATA = 'swagger_response_metadata';

export interface SwaggerResponseMetadata {
  message?: string;
  wrapData?: boolean;
}

@Injectable()
export class SwaggerResponseInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const metadata = this.reflector.get<SwaggerResponseMetadata>(
      SWAGGER_RESPONSE_METADATA,
      context.getHandler(),
    );

    return next.handle().pipe(
      map((data) => {
        if (!metadata?.wrapData) {
          return data;
        }

        return {
          success: true,
          message: metadata.message || 'Operation completed successfully',
          data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
