export declare class Otp {
    id: string;
    phone: string;
    code: string;
    expiresAt: Date;
    isUsed: boolean;
    attempts: number;
    createdAt: Date;
    constructor();
}
