import { BadGatewayException, BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GetPricesDto } from './dto/get-prices.dto';
import type { PriceResponse } from './types/price-response.type';
import { ScrapDbService } from './scrap-db/scrap-db.service';

@Injectable()
export class PriceService {
  private readonly logger = new Logger(PriceService.name);
  private readonly latestPricesPerProduct: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly scrapDbService: ScrapDbService,
  ) {
    const raw = this.configService.get<string>('PRICE_LATEST_PRICES_PER_PRODUCT');
    const parsed = raw ? Number(raw) : 2;
    this.latestPricesPerProduct = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 2;
  }

  async getProducts(query: GetPricesDto): Promise<PriceResponse> {
    return this.fetchProductsFromScrapDb(query);
  }

  private async fetchProductsFromScrapDb(query: GetPricesDto): Promise<PriceResponse> {
    const name = query.name?.trim() || null;

    // Scrap DB uses integer ids; frontend sends them as string.
    let categoryId: number | null = null;
    if (query.category_id !== undefined) {
      const trimmed = query.category_id?.trim();
      if (!trimmed) categoryId = null;
      else {
        const parsed = Number(trimmed);
        if (!Number.isFinite(parsed)) throw new BadRequestException('Invalid category_id');
        categoryId = parsed;
      }
    }

    const fromDateStr = query.from_date?.trim();
    const toDateStr = query.to_date?.trim();
    const fromDate = fromDateStr ? new Date(fromDateStr) : null;
    const toDate = toDateStr ? new Date(toDateStr) : null;
    if (fromDate && Number.isNaN(fromDate.getTime())) throw new BadRequestException('Invalid from_date');
    if (toDate && Number.isNaN(toDate.getTime())) throw new BadRequestException('Invalid to_date');

    const minPrice = (query.min_price ?? query.price_from ?? null) as number | null;
    const maxPrice = (query.max_price ?? query.price_to ?? null) as number | null;
    const priceType = (query.price_type ?? 'any').trim() as 'any' | 'wholesale' | 'retail';

    // Root grouping: each product is mapped to the top-most parent category (waste type).
    const sql = `
      WITH RECURSIVE
      subtree AS (
        SELECT c.id
        FROM scrap_categories c
        WHERE $2::int IS NOT NULL AND c.id = $2
        UNION ALL
        SELECT child.id
        FROM scrap_categories child
        JOIN subtree s ON child.parent_id = s.id
      ),
      product_categories AS (
        SELECT DISTINCT p.category_id
        FROM scrap_products p
        WHERE ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%')
          AND ($2::int IS NULL OR p.category_id IN (SELECT id FROM subtree))
      ),
      cat_walk AS (
        SELECT pc.category_id, c.id AS current_id, c.parent_id
        FROM product_categories pc
        JOIN scrap_categories c ON c.id = pc.category_id
        UNION ALL
        SELECT w.category_id, p.id AS current_id, p.parent_id
        FROM cat_walk w
        JOIN scrap_categories p ON p.id = w.parent_id
      ),
      root_map AS (
        SELECT
          w.category_id,
          r.id AS root_id,
          r.name AS root_name,
          r.slug AS root_slug,
          r.parent_id AS root_parent_id,
          r.description AS root_description,
          r.source AS root_source,
          r."createdAt" AS root_created_at,
          r."updatedAt" AS root_updated_at
        FROM cat_walk w
        JOIN scrap_categories r ON r.id = w.current_id
        WHERE w.parent_id IS NULL
      ),
      ranked AS (
        SELECT
          rm.root_id,
          rm.root_name,
          rm.root_slug,
          rm.root_parent_id,
          rm.root_description,
          rm.root_source,
          rm.root_created_at,
          rm.root_updated_at,

          p.id AS product_id,
          p.name AS product_name,
          p.slug AS product_slug,
          p."createdAt" AS product_created_at,
          p."updatedAt" AS product_updated_at,

          child.id AS product_category_id,
          child.name AS product_category_name,
          child.slug AS product_category_slug,
          child.parent_id AS product_category_parent_id,
          child.description AS product_category_description,
          child.source AS product_category_source,
          child."createdAt" AS product_category_created_at,
          child."updatedAt" AS product_category_updated_at,

          pr.id AS price_id,
          pr.product_id AS price_product_id,
          pr.wholesale_price,
          pr.retail_price,
          pr."createdAt" AS price_created_at,
          pr."updatedAt" AS price_updated_at,

          ROW_NUMBER() OVER (
            PARTITION BY p.id
            ORDER BY pr."createdAt" DESC, pr.id DESC
          ) AS rn
        FROM scrap_products p
        JOIN scrap_categories child ON child.id = p.category_id
        JOIN root_map rm ON rm.category_id = child.id
        JOIN scrap_prices pr ON pr.product_id = p.id
        WHERE ($1::text IS NULL OR p.name ILIKE '%' || $1 || '%')
          AND ($2::int IS NULL OR p.category_id IN (SELECT id FROM subtree))
          AND ($3::timestamp IS NULL OR pr."createdAt" >= $3)
          AND ($4::timestamp IS NULL OR pr."createdAt" <= $4)
          AND (
            ($5::double precision IS NULL AND $6::double precision IS NULL)
            OR (
              CASE
                WHEN $7::text = 'wholesale' THEN
                  (
                    ($5::double precision IS NULL OR pr.wholesale_price >= $5::double precision)
                    AND ($6::double precision IS NULL OR pr.wholesale_price <= $6::double precision)
                  )
                WHEN $7::text = 'retail' THEN
                  (
                    ($5::double precision IS NULL OR pr.retail_price >= $5::double precision)
                    AND ($6::double precision IS NULL OR pr.retail_price <= $6::double precision)
                  )
                ELSE
                  (
                    (
                      ($5::double precision IS NULL OR pr.wholesale_price >= $5::double precision)
                      AND ($6::double precision IS NULL OR pr.wholesale_price <= $6::double precision)
                    )
                    OR
                    (
                      ($5::double precision IS NULL OR pr.retail_price >= $5::double precision)
                      AND ($6::double precision IS NULL OR pr.retail_price <= $6::double precision)
                    )
                  )
              END
            )
          )
      )
      SELECT *
      FROM ranked
      WHERE rn <= $8
      ORDER BY root_id ASC, product_name ASC, price_created_at DESC, price_id DESC;
    `;

    const params = [
      name,
      categoryId,
      fromDate,
      toDate,
      minPrice,
      maxPrice,
      priceType,
      this.latestPricesPerProduct,
    ];

    try {
      const result = await this.scrapDbService.query<any>(sql, params);
      return this.groupRowsToPriceResponse(result.rows);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const stack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Scrap DB price query failed: ${message}`, stack);
      throw new BadGatewayException({ message: 'Scrap price database is unavailable' });
    }
  }

  private groupRowsToPriceResponse(rows: any[]): PriceResponse {
    const iso = (v: any): string => {
      if (v instanceof Date) return v.toISOString();
      return new Date(v).toISOString();
    };

    const rootById = new Map<
      string,
      {
        categoryItem: PriceResponse[number];
        products: Map<string, { product: any; prices: any[] }>;
      }
    >();

    for (const row of rows) {
      const rootId = String(row.root_id);

      let root = rootById.get(rootId);
      if (!root) {
        root = {
          categoryItem: {
            categoryName: row.root_name,
            categoryId: rootId,
            category: {
              id: rootId,
              name: row.root_name,
              slug: row.root_slug,
              parent_id: row.root_parent_id === null ? null : String(row.root_parent_id),
              description: row.root_description ?? null,
              source: row.root_source ?? null,
              createdAt: iso(row.root_created_at),
              updatedAt: iso(row.root_updated_at),
            },
            data: [],
          },
          products: new Map(),
        };
        rootById.set(rootId, root);
      }

      const productId = String(row.product_id);
      let productGroup = root.products.get(productId);
      if (!productGroup) {
        const productCategory = {
          _id: String(row.product_category_id),
          name: row.product_category_name,
          slug: row.product_category_slug,
          parent_id: row.product_category_parent_id === null ? null : String(row.product_category_parent_id),
          description: row.product_category_description ?? null,
          source: row.product_category_source ?? null,
          createdAt: iso(row.product_category_created_at),
          updatedAt: iso(row.product_category_updated_at),
        };

        const product = {
          id: productId,
          name: row.product_name,
          slug: row.product_slug,
          createdAt: iso(row.product_created_at),
          updatedAt: iso(row.product_updated_at),
          category: productCategory,
        };

        productGroup = { product, prices: [] };
        root.products.set(productId, productGroup);
      }

      productGroup.prices.push({
        priceId: row.price_id !== null && row.price_id !== undefined ? String(row.price_id) : undefined,
        product_id: productId,
        wholesale_price: Number(row.wholesale_price),
        retail_price: Number(row.retail_price),
        createdAt: iso(row.price_created_at),
        updatedAt: iso(row.price_updated_at),
        product: productGroup.product,
      });
    }

    const out: PriceResponse = [];
    for (const root of rootById.values()) {
      out.push({
        ...root.categoryItem,
        data: Array.from(root.products.values()).map((p) => p.prices),
      });
    }
    return out;
  }
}

