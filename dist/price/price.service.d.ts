import { ConfigService } from '@nestjs/config';
import type { GetPricesDto } from './dto/get-prices.dto';
import type { PriceResponse } from './types/price-response.type';
import { ScrapDbService } from './scrap-db/scrap-db.service';
export declare class PriceService {
    private readonly configService;
    private readonly scrapDbService;
    private readonly logger;
    private readonly latestPricesPerProduct;
    constructor(configService: ConfigService, scrapDbService: ScrapDbService);
    getProducts(query: GetPricesDto): Promise<PriceResponse>;
    private fetchProductsFromScrapDb;
    private groupRowsToPriceResponse;
}
