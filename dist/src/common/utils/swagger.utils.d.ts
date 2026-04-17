import { Type } from '@nestjs/common';
export declare function createPaginatedResponseSchema<T>(itemType: Type<T>): any;
export declare function createSuccessResponseSchema<T>(itemType?: Type<T>, description?: string): any;
export declare function createErrorResponseSchema(statusCode: number, message: string): any;
export declare const SwaggerSchemas: {
    ValidationError: any;
    Unauthorized: any;
    Forbidden: any;
    NotFound: any;
    InternalServerError: any;
};
