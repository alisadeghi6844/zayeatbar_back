import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
  ValueTransformer,
} from 'typeorm';
import { normalizeNumericScaleString } from '../../../common/utils/numeric-string.util';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import {
  ListingPriceType,
  ListingPriceUnit,
  ListingQuantityUnit,
  ListingStatus,
  ListingType,
} from '../../../common/enums';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../category/entities';
import { ListingMedia } from './listing-media.entity';
import { ListingAttributeValue } from './listing-attribute-value.entity';

const listingQuantityTransformer: ValueTransformer = {
  to: (value: unknown) =>
    value === null || value === undefined ? value : normalizeNumericScaleString(String(value)),
  from: (value: unknown) =>
    value === null || value === undefined ? value : normalizeNumericScaleString(String(value)),
};

@Entity('listings')
@Index(['type', 'status'])
@Index(['categoryId'])
@Index(['city', 'province'])
@Index(['createdAt'])
export class Listing extends UuidBaseEntity {
  @Column({ type: 'varchar', length: 180 })
  title: string;

  @Column({ type: 'enum', enum: ListingType })
  type: ListingType;

  @Column({ type: 'enum', enum: ListingStatus, default: ListingStatus.PENDING })
  status: ListingStatus;

  @Column({ type: 'uuid', nullable: true })
  ownerId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner?: User | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  contactPhone?: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  companyName?: string | null;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 3,
    transformer: listingQuantityTransformer,
  })
  quantity: string;

  @Column({
    type: 'enum',
    enum: ListingQuantityUnit,
    enumName: 'listings_unit_enum',
    default: ListingQuantityUnit.TON,
  })
  unit: ListingQuantityUnit;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  province?: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city?: string | null;

  @Column({ type: 'enum', enum: ListingPriceType })
  priceType: ListingPriceType;

  @Column({ type: 'bigint', nullable: true })
  priceAmount?: number | null;

  @Column({ type: 'enum', enum: ListingPriceUnit, nullable: true })
  priceUnit?: ListingPriceUnit | null;

  @Column({ type: 'varchar', length: 8, default: 'IRR' })
  currency: string;

  @Column({ type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'boolean', default: false })
  showOnHomePage: boolean;

  /** Owner can hide listing from public without deleting it. */
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  viewsCount: number;

  @Column({ type: 'int', default: 0 })
  contactsCount: number;

  @Column({ type: 'int', default: 0 })
  sortScore: number;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt?: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt?: Date | null;

  @Column({ type: 'text', nullable: true })
  rejectReason?: string | null;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt?: Date | null;

  @Column({ type: 'uuid', nullable: true })
  reviewedByAdminId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewedByAdminId' })
  reviewedByAdmin?: User | null;

  @OneToMany(() => ListingMedia, (media) => media.listing, { cascade: true })
  media: ListingMedia[];

  @OneToMany(() => ListingAttributeValue, (value) => value.listing, {
    cascade: true,
  })
  attributes: ListingAttributeValue[];
}
