import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { User } from '../../users/entities/user.entity';
import { StoredFile } from '../../files/entities/stored-file.entity';

export enum SpecialBannerStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('special_banners')
@Index('IDX_special_banners_status_active_window', [
  'status',
  'isActive',
  'startAt',
  'endAt',
])
export class SpecialBanner extends UuidBaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty()
  @Column({ type: 'varchar', length: 120 })
  title: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 2000 })
  description: string;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  imageFileId: string;

  @ManyToOne(() => StoredFile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'imageFileId' })
  imageFile: StoredFile;

  @ApiProperty({ enum: SpecialBannerStatus })
  @Column({
    type: 'enum',
    enum: SpecialBannerStatus,
    enumName: 'special_banner_status_enum',
    default: SpecialBannerStatus.PENDING,
  })
  status: SpecialBannerStatus;

  @ApiProperty({ required: false, nullable: true })
  @Column({ type: 'varchar', length: 2000, nullable: true })
  rejectReason: string | null;

  @ApiProperty({ required: false, nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  startAt: Date | null;

  @ApiProperty({ required: false, nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  endAt: Date | null;

  @ApiProperty()
  @Column({ type: 'boolean', default: false })
  isActive: boolean;
}

