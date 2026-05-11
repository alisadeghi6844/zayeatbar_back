import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { BannerPosition } from '../../../../common/enums';
import { User } from '../../../users/entities/user.entity';

@Entity('banners')
@Index('IDX_banners_position_active_window', [
  'position',
  'isActive',
  'startAt',
  'endAt',
])
export class Banner extends UuidBaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty()
  @Column({ type: 'varchar', length: 512 })
  image: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 1024 })
  link: string;

  @ApiProperty({ enum: BannerPosition })
  @Column({
    type: 'enum',
    enum: BannerPosition,
    enumName: 'billing_banner_position_enum',
  })
  position: BannerPosition;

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
