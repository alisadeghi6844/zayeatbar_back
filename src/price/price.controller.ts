import { Controller, Get, Query } from '@nestjs/common';
import { ApiBadGatewayResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetPricesDto } from './dto/get-prices.dto';
import { PriceService } from './price.service';
import type { PriceResponse } from './types/price-response.type';

@ApiTags('price')
@Controller('price')
export class PriceController {
  constructor(private readonly priceService: PriceService) {}

  @Get('products')
  @ApiOperation({
    summary: 'Public products price feed',
    description: [
      'Public endpoint for frontend.',
      'Returns grouped products prices read directly from `zayeatbarscrap_db`.',
      'Without query params: returns all root categories (waste types) with their products and latest price records.',
      'With query params: applies filters directly on `zayeatbarscrap_db` and returns live filtered data.',
      '',
      'Supported query params: name, category_id, from_date, to_date, min_price, max_price, price_from, price_to, price_type.',
    ].join('\n'),
  })
  @ApiOkResponse({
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
  })
  @ApiBadGatewayResponse({
    description: 'Upstream price service error',
  })
  async getPublicProducts(@Query() query: GetPricesDto): Promise<PriceResponse> {
    return this.priceService.getProducts(query);
  }
}
