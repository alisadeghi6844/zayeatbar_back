# Price API (Public)

## Endpoint
- `GET /api/price/products`
- Public endpoint (no login required)

## Purpose
This endpoint returns grouped prices for frontend using price tables in the **main application database**:
- `scrap_categories` (root categories represent waste types)
- `scrap_products` (subcategories/products belong under categories)
- `scrap_prices` (wholesale_price & retail_price by product)

Backend is **request-driven** (no `CronJob`, no backend caching, no `price_snapshots` table).

## Query Parameters
All filters are optional:

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Case-insensitive substring search on `scrap_products.name` |
| `category_id` | `string` | Category id filter (includes **all descendants**). Use waste-type root id to get that waste type subtree. |
| `from_date` | `string (ISO date)` | Lower bound for `scrap_prices.createdAt` |
| `to_date` | `string (ISO date)` | Upper bound for `scrap_prices.createdAt` |
| `min_price` | `number` | Minimum price bound |
| `max_price` | `number` | Maximum price bound |
| `price_from` | `number` | Alias of `min_price` |
| `price_to` | `number` | Alias of `max_price` |
| `price_type` | `"any" \| "wholesale" \| "retail"` | Which price to use for filtering |

### latest price records
For each `product`, backend returns the latest **N** price rows (default `2`).
Control N via env:
- `PRICE_LATEST_PRICES_PER_PRODUCT` (optional)

## Waste Type Grouping
- Results are grouped by **root categories** where `parent_id IS NULL`.
- In your business, these root categories should map to waste types like: `فلزی` / `غیرفلزی` / `الکترونیکی`.

## Response Format
Response type: `PriceResponse[]` (array of root categories).

Each root item:
- `categoryName: string`
- `categoryId: string`
- `category: RootCategory` (root category object)
- `data: PricePayload[][]`

Where:
- `data` is an array of products; each product has an array of (latest) price payloads.
- Each `PricePayload` includes `product` object and price fields.

### JSON Example (shape)
```json
[
  {
    "categoryName": "فلزی",
    "categoryId": "1",
    "category": {
      "id": "1",
      "name": "فلزی",
      "slug": "metals",
      "parent_id": null,
      "description": null,
      "source": null,
      "createdAt": "2026-04-01T00:00:00.000Z",
      "updatedAt": "2026-04-01T00:00:00.000Z"
    },
    "data": [
      [
        {
          "priceId": "101",
          "product_id": "10",
          "wholesale_price": 2500,
          "retail_price": 2700,
          "createdAt": "2026-04-20T10:00:00.000Z",
          "updatedAt": "2026-04-20T10:00:00.000Z",
          "product": {
            "id": "10",
            "name": "میلگرد 16",
            "slug": "rebar-16",
            "createdAt": "2026-04-10T00:00:00.000Z",
            "updatedAt": "2026-04-10T00:00:00.000Z",
            "category": {
              "_id": "2",
              "name": "میلگرد",
              "slug": "rebar",
              "parent_id": "1",
              "description": null,
              "source": null,
              "createdAt": "2026-04-10T00:00:00.000Z",
              "updatedAt": "2026-04-10T00:00:00.000Z"
            }
          }
        },
        {
          "priceId": "99",
          "product_id": "10",
          "wholesale_price": 2400,
          "retail_price": 2600,
          "createdAt": "2026-04-19T10:00:00.000Z",
          "updatedAt": "2026-04-19T10:00:00.000Z",
          "product": { "... same as above ..." }
        }
      ]
    ]
  }
]
```

 