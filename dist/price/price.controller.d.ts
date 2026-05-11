import { GetPricesDto } from './dto/get-prices.dto';
import { PriceService } from './price.service';
import type { PriceResponse } from './types/price-response.type';
export declare class PriceController {
    private readonly priceService;
    constructor(priceService: PriceService);
    getPublicProducts(query: GetPricesDto): Promise<PriceResponse>;
}
