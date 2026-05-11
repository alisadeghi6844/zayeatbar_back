import { DataSource, Repository } from 'typeorm';
import { Listing } from '../../listings/entities/listing.entity';
import { PaymentsService } from '../payment/payments.service';
import { FreeAccessService } from '../free-access/free-access.service';
import { PurchaseFeatureDto } from './dto/purchase-feature.dto';
import { GrantFeatureDto } from './dto/grant-feature.dto';
import { Feature } from './entities/feature.entity';
import { UserFeature } from './entities/user-feature.entity';
import type { GrantFeaturePayload } from './types/grant-feature-payload';
export declare class FeaturesService {
    private readonly userFeatureRepo;
    private readonly featureRepo;
    private readonly listingRepo;
    private readonly dataSource;
    private readonly paymentsService;
    private readonly freeAccessService;
    constructor(userFeatureRepo: Repository<UserFeature>, featureRepo: Repository<Feature>, listingRepo: Repository<Listing>, dataSource: DataSource, paymentsService: PaymentsService, freeAccessService: FreeAccessService);
    private resolveFeature;
    private assertListingOwned;
    private buildValidityWhere;
    grantFeature(userId: string, featureCode: string, payload: GrantFeaturePayload): Promise<UserFeature>;
    grantFeatureFromAdminDto(dto: GrantFeatureDto): Promise<UserFeature>;
    purchase(userId: string, dto: PurchaseFeatureDto): Promise<UserFeature>;
    hasFeature(userId: string, featureCode: string, listingId?: string): Promise<boolean>;
    consumeFeature(userId: string, featureCode: string, amount?: number, listingId?: string): Promise<UserFeature>;
    getUserFeatures(userId: string): Promise<UserFeature[]>;
}
