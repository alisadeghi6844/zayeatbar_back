import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { ListingMediaType } from '../../../common/enums';
import { StoredFile } from '../../files/entities';
import { Listing } from './listing.entity';
export declare class ListingMedia extends UuidBaseEntity {
    listingId: string;
    listing: Listing;
    fileId: string;
    file: StoredFile;
    mediaType: ListingMediaType;
    isPrimary: boolean;
    order: number;
}
