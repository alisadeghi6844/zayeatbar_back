import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
export interface Response<T> {
    success: boolean;
    data: T;
    message?: string;
    timestamp: string;
}
export declare class StandardResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    timestamp: string;
}
export declare class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
    private readonly reflector;
    constructor(reflector: Reflector);
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
}
