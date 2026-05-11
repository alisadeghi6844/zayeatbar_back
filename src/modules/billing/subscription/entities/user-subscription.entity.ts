import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { SubscriptionType } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';

@Entity('user_subscriptions')
@Index('IDX_user_subscriptions_user_type_active', [
  'userId',
  'type',
  'isActive',
])
export class UserSubscription extends UuidBaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ enum: SubscriptionType })
  @Column({
    type: 'enum',
    enum: SubscriptionType,
    enumName: 'billing_subscription_type_enum',
  })
  type: SubscriptionType;

  @ApiProperty()
  @Column({ type: 'timestamp' })
  startAt: Date;

  @ApiProperty()
  @Column({ type: 'timestamp' })
  endAt: Date;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
