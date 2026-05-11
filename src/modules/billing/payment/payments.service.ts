import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { PaymentStatus, PaymentType } from '../../../common/enums';
import { PAYMENT_GATEWAY } from '../billing.constants';
import { Payment } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import type { IPaymentGateway } from './interfaces/payment-gateway.interface';

export interface CreateAndChargeParams {
  userId: string;
  amount: string;
  type: PaymentType;
  refId?: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @Inject(PAYMENT_GATEWAY)
    private readonly gateway: IPaymentGateway,
  ) {}

  async findByUserId(userId: string, take = 50): Promise<Payment[]> {
    return this.paymentRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take,
    });
  }

  async findById(id: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { id } });
  }

  async createPaymentRecord(
    dto: CreatePaymentDto,
    actingUserId: string,
    options: { allowUserIdOverride: boolean },
  ): Promise<Payment> {
    const targetUserId =
      options.allowUserIdOverride && dto.userId ? dto.userId : actingUserId;
    if (
      !options.allowUserIdOverride &&
      dto.userId &&
      dto.userId !== actingUserId
    ) {
      throw new BadRequestException('Cannot create payment for another user');
    }
    const refId = dto.refId ?? `pay_${randomUUID()}`;
    const row = this.paymentRepo.create({
      userId: targetUserId,
      amount: dto.amount,
      type: dto.type,
      status: dto.status ?? PaymentStatus.PENDING,
      refId,
    });
    return this.paymentRepo.save(row);
  }

  /**
   * Persists a pending row, runs the configured gateway, then updates status.
   */
  async createAndCharge(params: CreateAndChargeParams): Promise<Payment> {
    const refId = params.refId ?? `pay_${randomUUID()}`;
    const pending = await this.paymentRepo.save(
      this.paymentRepo.create({
        userId: params.userId,
        amount: params.amount,
        type: params.type,
        status: PaymentStatus.PENDING,
        refId,
      }),
    );

    const result = await this.gateway.charge({
      refId: pending.refId,
      userId: pending.userId,
      amount: pending.amount,
      type: pending.type,
    });

    pending.status = result.success
      ? PaymentStatus.SUCCESS
      : PaymentStatus.FAILED;
    return this.paymentRepo.save(pending);
  }

  async chargeExisting(paymentId: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { id: paymentId },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Payment is not pending');
    }
    const result = await this.gateway.charge({
      refId: payment.refId,
      userId: payment.userId,
      amount: payment.amount,
      type: payment.type,
    });
    payment.status = result.success
      ? PaymentStatus.SUCCESS
      : PaymentStatus.FAILED;
    return this.paymentRepo.save(payment);
  }
}
