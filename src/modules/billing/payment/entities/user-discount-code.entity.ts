import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { User } from '../../../users/entities/user.entity';
import { DiscountCode } from './discount-code.entity';

@Entity('user_discount_codes')
@Index('IDX_user_discount_codes_user_discount', ['userId', 'discountCodeId'])
export class UserDiscountCode extends UuidBaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  discountCodeId: string;

  @ManyToOne(() => DiscountCode, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'discountCodeId' })
  discountCode: DiscountCode;

  @ApiProperty({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  assignedAt: Date | null;

  @ApiProperty()
  @Column({ type: 'int', default: 0 })
  useCount: number;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ApiProperty({ nullable: true })
  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;
}
