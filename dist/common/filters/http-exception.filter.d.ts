import { ExceptionFilter, ArgumentsHost, HttpException } from '@nestjs/common';
export declare class ErrorResponse {
    success: boolean;
    statusCode: number;
    timestamp: string;
    path: string;
    method: string;
    message: string;
    errors?: string[];
}
export declare class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost): void;
}
