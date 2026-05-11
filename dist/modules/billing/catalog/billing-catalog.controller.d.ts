import { BillingCatalogService } from './billing-catalog.service';
export declare class BillingCatalogController {
    private readonly billingCatalogService;
    constructor(billingCatalogService: BillingCatalogService);
    listSubscriptionPlans(): Promise<import("./billing-catalog.service").BillingCatalogSubscriptionItem[]>;
    listFeaturePlans(): Promise<import("./billing-catalog.service").BillingCatalogFeatureItem[]>;
}
