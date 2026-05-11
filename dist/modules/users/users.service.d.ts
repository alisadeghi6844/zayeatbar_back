import { Repository } from 'typeorm';
import { FeatureValueType } from '../../common/enums';
import { User } from './entities/user.entity';
import { StoredFile } from '../files/entities';
import { Category } from '../category/entities/category.entity';
import { FeaturePlan } from '../billing/feature/entities/feature-plan.entity';
import { UserFeature } from '../billing/feature/entities/user-feature.entity';
import { SubscriptionPlan } from '../billing/subscription/entities/subscription-plan.entity';
import { UserSubscription } from '../billing/subscription/entities/user-subscription.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { IPaginationResult } from '../../common/interfaces/pagination-result.interface';
import { CategoryService } from '../category/category.service';
import { LocationService } from '../location/location.service';
export type UserPublicListingRow = User & {
    provinceName?: string;
    cityName?: string;
};
export declare class UsersService {
    private readonly userRepository;
    private readonly storedFileRepository;
    private readonly subscriptionPlanRepository;
    private readonly featurePlanRepository;
    private readonly userSubscriptionRepository;
    private readonly userFeatureRepository;
    private readonly categoryRepository;
    private readonly categoryService;
    private readonly locationService;
    constructor(userRepository: Repository<User>, storedFileRepository: Repository<StoredFile>, subscriptionPlanRepository: Repository<SubscriptionPlan>, featurePlanRepository: Repository<FeaturePlan>, userSubscriptionRepository: Repository<UserSubscription>, userFeatureRepository: Repository<UserFeature>, categoryRepository: Repository<Category>, categoryService: CategoryService, locationService: LocationService);
    create(createUserDto: CreateUserDto): Promise<User>;
    findAll(paginationDto: PaginationDto, search?: string, userType?: string): Promise<IPaginationResult<User>>;
    findBuyers(paginationDto: PaginationDto, search?: string): Promise<IPaginationResult<UserPublicListingRow>>;
    findSellers(paginationDto: PaginationDto, search?: string): Promise<IPaginationResult<UserPublicListingRow>>;
    private findUsersByMarketSide;
    findOne(id: string): Promise<User>;
    findOnePublicProfile(id: string): Promise<UserPublicListingRow>;
    findByPhone(phone: string): Promise<User>;
    findMe(userId: string): Promise<User>;
    updateMyAvatar(userId: string, file: {
        originalname: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
    }): Promise<User>;
    removeMyAvatar(userId: string): Promise<User>;
    updateMe(userId: string, updateMeDto: UpdateMeDto): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<User>;
    remove(id: string): Promise<void>;
    getMyBillingContext(userId: string): Promise<{
        subscriptionCatalog: {
            code: string;
            name: string;
            type: import("../../common/enums").SubscriptionType;
            durationDays: number;
            priceAmount: string;
        }[];
        featureCatalog: {
            code: string;
            name: string;
            featureCode: string;
            featureName: string;
            valueType: FeatureValueType;
            activationMode: "BOOLEAN_FLAG" | "USAGE_COUNT" | "TIME_WINDOW";
            priceAmount: string;
            grantValueBoolean: boolean;
            grantCount: number;
            grantDurationDays: number;
        }[];
        activeSubscriptions: {
            type: import("../../common/enums").SubscriptionType;
            startAt: Date;
            endAt: Date;
        }[];
        activeFeatures: {
            featureCode: string;
            featureName: string;
            valueType: FeatureValueType;
            listingId: string;
            remainingCount: number;
            startAt: Date;
            endAt: Date;
        }[];
    }>;
    private withAvatarPath;
    private looksLikeUuid;
    private resolveGeographyLabel;
    private isProfileCompleteForLevel2;
}
