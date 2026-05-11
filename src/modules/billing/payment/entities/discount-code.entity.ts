import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { DiscountTarget, DiscountType } from '../../../../common/enums';

@Entity('discount_codes')
@Index('IDX_discount_codes_target_active', ['target', 'isActive'])
export class DiscountCode extends UuidBaseEntity {
  @ApiProperty()
  @Column({ type: 'varchar', length: 64, unique: true })
  code: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ enum: DiscountType })
  @Column({
    type: 'enum',
    enum: DiscountType,
    enumName: 'billing_discount_type_enum',
  })
  type: DiscountType;

  @ApiProperty({
    description: 'PERCENT uses 1-100, FIXED uses smallest currency unit',
  })
  @Column({ type: 'int' })
  value: number;

  @ApiProperty({ enum: DiscountTarget })
  @Column({
    type: 'enum',
    enum: DiscountTarget,
    enumName: 'billing_discount_target_enum',
  })
  target: DiscountTarget;

  @ApiProperty({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  startsAt: Date | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  endsAt: Date | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'int', nullable: true })
  maxTotalUses: number | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'int', nullable: true })
  maxUsesPerUser: number | null;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
