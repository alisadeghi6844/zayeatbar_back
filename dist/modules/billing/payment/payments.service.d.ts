import { Repository } from 'typeorm';
import { PaymentType } from '../../../common/enums';
import { Payment } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import type { IPaymentGateway } from './interfaces/payment-gateway.interface';
export interface CreateAndChargeParams {
    userId: string;
    amount: string;
    type: PaymentType;
    refId?: string;
}
export declare class PaymentsService {
    private readonly paymentRepo;
    private readonly gateway;
    constructor(paymentRepo: Repository<Payment>, gateway: IPaymentGateway);
    findByUserId(userId: string, take?: number): Promise<Payment[]>;
    findById(id: string): Promise<Payment | null>;
    createPaymentRecord(dto: CreatePaymentDto, actingUserId: string, options: {
        allowUserIdOverride: boolean;
    }): Promise<Payment>;
    createAndCharge(params: CreateAndChargeParams): Promise<Payment>;
    chargeExisting(paymentId: string): Promise<Payment>;
}
