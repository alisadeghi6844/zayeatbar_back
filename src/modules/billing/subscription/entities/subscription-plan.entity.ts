import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { SubscriptionType } from '../../../../common/enums';

@Entity('subscription_plans')
@Index('IDX_subscription_plans_type_active', ['type', 'isActive'])
export class SubscriptionPlan extends UuidBaseEntity {
  @ApiProperty()
  @Column({ type: 'varchar', length: 64, unique: true })
  code: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ enum: SubscriptionType })
  @Column({
    type: 'enum',
    enum: SubscriptionType,
    enumName: 'billing_subscription_type_enum',
  })
  type: SubscriptionType;

  @ApiProperty()
  @Column({ type: 'int' })
  durationDays: number;

  @ApiProperty({
    description: 'Price in smallest currency unit (string for bigint safety)',
  })
  @Column({ type: 'bigint' })
  priceAmount: string;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
