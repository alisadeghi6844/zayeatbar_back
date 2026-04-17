import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { ListingMediaType } from '../../../common/enums';
import { StoredFile } from '../../files/entities';
import { Listing } from './listing.entity';

@Entity('listing_media')
@Index(['listingId', 'order'])
@Index('UQ_listing_media_primary_per_listing', ['listingId'], {
  unique: true,
  where: '"isPrimary" = true',
})
export class ListingMedia extends UuidBaseEntity {
  @Column({ type: 'uuid' })
  listingId: string;

  @ManyToOne(() => Listing, (listing) => listing.media, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listingId' })
  listing: Listing;

  @Column({ type: 'uuid' })
  fileId: string;

  @ManyToOne(() => StoredFile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'fileId' })
  file: StoredFile;

  @Column({ type: 'enum', enum: ListingMediaType })
  mediaType: ListingMediaType;

  @Column({ type: 'boolean', default: false })
  isPrimary: boolean;

  @Column({ type: 'int', default: 0 })
  order: number;
}
