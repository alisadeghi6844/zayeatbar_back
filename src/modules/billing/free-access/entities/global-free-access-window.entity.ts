import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';

@Entity('billing_global_free_access_windows')
@Index('IDX_billing_global_free_access_active_window', [
  'isActive',
  'startsAt',
  'endsAt',
])
export class GlobalFreeAccessWindow extends UuidBaseEntity {
  @ApiProperty()
  @Column({ type: 'timestamp' })
  startsAt: Date;

  @ApiProperty()
  @Column({ type: 'timestamp' })
  endsAt: Date;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ApiPropertyOptional({ nullable: true })
  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  appliesToSubscriptions: boolean;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  appliesToFeatures: boolean;
}
