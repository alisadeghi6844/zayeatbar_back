import type { ChargePaymentInput, ChargePaymentResult, IPaymentGateway } from '../interfaces/payment-gateway.interface';
export declare class MockPaymentGateway implements IPaymentGateway {
    charge(input: ChargePaymentInput): Promise<ChargePaymentResult>;
}
