import { CreateListingDto } from './create-listing.dto';
export declare class AdminCreateListingForUserDto extends CreateListingDto {
    userId?: string;
    phone?: string;
    companyName?: string;
}
