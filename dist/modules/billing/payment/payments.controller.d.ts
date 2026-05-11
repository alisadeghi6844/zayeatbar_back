import type { Request } from 'express';
import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    list(req: Request): Promise<import("./entities/payment.entity").Payment[]>;
}
