import type { Request } from 'express';
import { ConsumeFeatureDto } from './dto/consume-feature.dto';
import { PurchaseFeatureDto } from './dto/purchase-feature.dto';
import { FeaturesService } from './features.service';
export declare class FeaturesController {
    private readonly featuresService;
    constructor(featuresService: FeaturesService);
    getMine(req: Request): Promise<import("./entities/user-feature.entity").UserFeature[]>;
    purchase(req: Request, dto: PurchaseFeatureDto): Promise<import("./entities/user-feature.entity").UserFeature>;
    consume(req: Request, code: string, dto: ConsumeFeatureDto): Promise<import("./entities/user-feature.entity").UserFeature>;
}
