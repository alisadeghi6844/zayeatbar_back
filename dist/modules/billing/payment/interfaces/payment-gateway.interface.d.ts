import { PaymentType } from '../../../../common/enums';
export interface ChargePaymentInput {
    refId: string;
    userId: string;
    amount: string;
    type: PaymentType;
}
export interface ChargePaymentResult {
    success: boolean;
    gatewayTransactionId?: string;
    failureReason?: string;
}
export interface IPaymentGateway {
    charge(input: ChargePaymentInput): Promise<ChargePaymentResult>;
}
