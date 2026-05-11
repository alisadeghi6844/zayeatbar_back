import { User } from '../../../users/entities/user.entity';
import { Listing } from '../../../listings/entities/listing.entity';
import { Feature } from './feature.entity';
export declare class UserFeature {
    id: string;
    createdAt: Date;
    userId: string;
    user: User;
    featureId: string;
    feature: Feature;
    listingId: string | null;
    listing?: Listing | null;
    valueBoolean: boolean | null;
    remainingCount: number | null;
    startAt: Date | null;
    endAt: Date | null;
}
