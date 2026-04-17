import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
export declare const SWAGGER_RESPONSE_METADATA = "swagger_response_metadata";
export interface SwaggerResponseMetadata {
    message?: string;
    wrapData?: boolean;
}
export declare class SwaggerResponseInterceptor implements NestInterceptor {
    private reflector;
    constructor(reflector: Reflector);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
}
