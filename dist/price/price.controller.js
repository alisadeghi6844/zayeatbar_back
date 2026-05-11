"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const get_prices_dto_1 = require("./dto/get-prices.dto");
const price_service_1 = require("./price.service");
let PriceController = class PriceController {
    constructor(priceService) {
        this.priceService = priceService;
    }
    async getPublicProducts(query) {
        return this.priceService.getProducts(query);
    }
};
exports.PriceController = PriceController;
__decorate([
    (0, common_1.Get)('products'),
    (0, swagger_1.ApiOperation)({
        summary: 'Public products price feed',
        description: [
            'Public endpoint for frontend.',
            'Returns grouped products prices read directly from `zayeatbarscrap_db`.',
            'Without query params: returns all root categories (waste types) with their products and latest price records.',
            'With query params: applies filters directly on `zayeatbarscrap_db` and returns live filtered data.',
            '',
            'Supported query params: name, category_id, from_date, to_date, min_price, max_price, price_from, price_to, price_type.',
        ].join('\n'),
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Grouped products prices by root category',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    categoryName: { type: 'string', example: 'فلزات' },
                    categoryId: { type: 'string', example: '6952cf56b3aec6535dc0fe9a' },
                    category: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            name: { type: 'string' },
                            slug: { type: 'string' },
                            parent_id: { type: 'string', nullable: true },
                            description: { type: 'string', nullable: true },
                            source: { type: 'string', nullable: true },
                            createdAt: { type: 'string', format: 'date-time' },
                            updatedAt: { type: 'string', format: 'date-time' },
                        },
                    },
                    data: {
                        type: 'array',
                        items: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    priceId: { type: 'string', nullable: true },
                                    product_id: { type: 'string', nullable: true },
                                    wholesale_price: { type: 'number' },
                                    retail_price: { type: 'number' },
                                    createdAt: { type: 'string', format: 'date-time' },
                                    updatedAt: { type: 'string', format: 'date-time' },
                                    product: {
                                        type: 'object',
                                        nullable: true,
                                        properties: {
                                            id: { type: 'string' },
                                            name: { type: 'string' },
                                            slug: { type: 'string' },
                                            createdAt: { type: 'string', format: 'date-time' },
                                            updatedAt: { type: 'string', format: 'date-time' },
                                            category: {
                                                type: 'object',
                                                nullable: true,
                                                properties: {
                                                    _id: { type: 'string' },
                                                    name: { type: 'string' },
                                                    slug: { type: 'string' },
                                                    parent_id: { type: 'string', nullable: true },
                                                    description: { type: 'string', nullable: true },
                                                    source: { type: 'string', nullable: true },
                                                    createdAt: { type: 'string', format: 'date-time' },
                                                    updatedAt: { type: 'string', format: 'date-time' },
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiBadGatewayResponse)({
        description: 'Upstream price service error',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_prices_dto_1.GetPricesDto]),
    __metadata("design:returntype", Promise)
], PriceController.prototype, "getPublicProducts", null);
exports.PriceController = PriceController = __decorate([
    (0, swagger_1.ApiTags)('price'),
    (0, common_1.Controller)('price'),
    __metadata("design:paramtypes", [price_service_1.PriceService])
], PriceController);
//# sourceMappingURL=price.controller.js.map