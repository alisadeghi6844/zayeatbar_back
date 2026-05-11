export declare class SuccessResponseDto<T = any> {
    success: boolean;
    message: string;
    data?: T;
    timestamp: string;
}
export declare class ErrorResponseDto {
    success: boolean;
    message: string;
    statusCode: number;
    timestamp: string;
    path?: string;
}
export declare class ValidationErrorResponseDto extends ErrorResponseDto {
    errors: string[];
}
