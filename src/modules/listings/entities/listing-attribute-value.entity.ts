import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import {
  AttributeOption,
  CategoryAttribute,
} from '../../category/entities';
import { Listing } from './listing.entity';

@Entity('listing_attribute_values')
@Index(['listingId', 'attributeId'], { unique: true })
export class ListingAttributeValue extends UuidBaseEntity {
  @Column({ type: 'uuid' })
  listingId: string;

  @ManyToOne(() => Listing, (listing) => listing.attributes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'listingId' })
  listing: Listing;

  @Column({ type: 'uuid' })
  attributeId: string;

  @ManyToOne(() => CategoryAttribute, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'attributeId' })
  attribute: CategoryAttribute;

  @Column({ type: 'uuid', nullable: true })
  optionId?: string | null;

  @ManyToOne(() => AttributeOption, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'optionId' })
  option?: AttributeOption | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  valueText?: string | null;

  @Column({ type: 'numeric', precision: 18, scale: 3, nullable: true })
  valueNumber?: string | null;

  @Column({ type: 'boolean', nullable: true })
  valueBoolean?: boolean | null;

  @Column({ type: 'jsonb', nullable: true })
  valueJson?: unknown;
}
