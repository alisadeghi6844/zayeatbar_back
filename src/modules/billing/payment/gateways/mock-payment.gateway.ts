import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type {
  ChargePaymentInput,
  ChargePaymentResult,
  IPaymentGateway,
} from '../interfaces/payment-gateway.interface';

/**
 * Placeholder gateway — swap `PAYMENT_GATEWAY` binding for a real PSP implementation.
 */
@Injectable()
export class MockPaymentGateway implements IPaymentGateway {
  async charge(input: ChargePaymentInput): Promise<ChargePaymentResult> {
    void input;
    return {
      success: true,
      gatewayTransactionId: `mock_tx_${randomUUID()}`,
    };
  }
}
