import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { AttributeOption, CategoryAttribute } from '../../category/entities';
import { Listing } from './listing.entity';
export declare class ListingAttributeValue extends UuidBaseEntity {
    listingId: string;
    listing: Listing;
    attributeId: string;
    attribute: CategoryAttribute;
    optionId?: string | null;
    option?: AttributeOption | null;
    valueText?: string | null;
    valueNumber?: string | null;
    valueBoolean?: boolean | null;
    valueJson?: unknown;
}
