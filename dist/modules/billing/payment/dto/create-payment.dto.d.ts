import { PaymentStatus, PaymentType } from '../../../../common/enums';
export declare class CreatePaymentDto {
    userId?: string;
    amount: string;
    type: PaymentType;
    refId?: string;
    status?: PaymentStatus;
}
