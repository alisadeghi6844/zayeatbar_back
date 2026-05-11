import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  CreateDateColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../../users/entities/user.entity';
import { Listing } from '../../../listings/entities/listing.entity';
import { Feature } from './feature.entity';

@Entity('user_features')
@Index('IDX_user_features_user_feature', ['userId', 'featureId'])
@Index('IDX_user_features_listing', ['listingId'])
export class UserFeature {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  createdAt: Date;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  featureId: string;

  @ManyToOne(() => Feature, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'featureId' })
  feature: Feature;

  @ApiProperty({ format: 'uuid', nullable: true })
  @Column({ type: 'uuid', nullable: true })
  listingId: string | null;

  @ManyToOne(() => Listing, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'listingId' })
  listing?: Listing | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'boolean', nullable: true })
  valueBoolean: boolean | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'int', nullable: true })
  remainingCount: number | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  startAt: Date | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  endAt: Date | null;
}
