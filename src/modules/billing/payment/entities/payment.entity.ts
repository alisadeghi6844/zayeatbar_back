import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { PaymentStatus, PaymentType } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';

@Entity('payments')
@Index('IDX_payments_user_created', ['userId', 'createdAt'])
export class Payment extends UuidBaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({
    description: 'Amount in smallest currency unit (string for bigint safety)',
  })
  @Column({ type: 'bigint' })
  amount: string;

  @ApiProperty({ enum: PaymentType })
  @Column({
    type: 'enum',
    enum: PaymentType,
    enumName: 'billing_payment_type_enum',
  })
  type: PaymentType;

  @ApiProperty({ enum: PaymentStatus })
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    enumName: 'billing_payment_status_enum',
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @ApiProperty()
  @Column({ type: 'varchar', length: 128, unique: true })
  refId: string;
}
