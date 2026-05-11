export declare class LoginLogsQueryDto {
    page?: number;
    limit?: number;
}
export declare class LoginLogItemDto {
    id: string;
    userId: string;
    loggedInAt: Date;
    ip: string | null;
    userAgent: string | null;
    scope: 'USER' | 'ADMIN';
    createdAt: Date;
}
export declare class LoginLogsResponseDto {
    data: LoginLogItemDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
