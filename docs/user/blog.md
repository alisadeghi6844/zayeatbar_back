# مستندات API وبلاگ (کلاینت / پابلیک)

> **Base URL:** `http://localhost:4000/api`  
> این APIها عمومی هستند و توکن نیاز ندارند.

---

## خلاصه مسیرها

- `GET /client/blog/categories`
- `GET /client/blog/categories/:id`
- `GET /client/blog/posts`
- `GET /client/blog/posts/:id`
- `GET /client/blog/posts/:id/related`

---

## 1) لیست مقالات منتشرشده

`GET /client/blog/posts`

فقط مقالاتی برمی‌گردند که:
- `status = PUBLISHED`
- `publishedAt` غیر null باشد
- دسته‌بندی مقاله فعال باشد (`category.isActive = true`)

### Query Params (اختیاری)

- `page`, `limit`
- `sortBy`, `sortOrder`
- `search`
- `title`, `subtitle`, `slug`
- `categoryId`, `categorySlug`
- `relatedCategoryId` (UUID) و/یا `relatedTags` (comma-separated یا array)
- `excludeId` (UUID) برای حذف مقاله جاری از لیست مرتبط
- `isFeatured`
- `seoTitle`, `seoDescription`, `seoTag`
- `createdFrom`, `createdTo`
- `publishedFrom`, `publishedTo`

> پارامتر `status` در API عمومی نادیده گرفته می‌شود.

### فیلدهای مجاز `sortBy`

- `createdAt`
- `updatedAt`
- `publishedAt`
- `title`
- `slug`
- `status`
- `isFeatured`

### نمونه درخواست

```http
GET /api/client/blog/posts?search=قیمت&categorySlug=market-analysis&isFeatured=true&page=1&limit=10&sortBy=publishedAt&sortOrder=desc
```

نمونه «مقالات مرتبط» با شرط OR (دسته‌بندی یا تگ):

```http
GET /api/client/blog/posts?excludeId=f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0&relatedCategoryId=7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3&relatedTags=قیمت,ضایعات&page=1&limit=6&sortBy=publishedAt&sortOrder=desc
```

### نمونه پاسخ

```json
{
  "data": [
    {
      "id": "f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0",
      "title": "راهنمای قیمت گذاری ضایعات آهن",
      "subtitle": "فاکتورهای موثر در بازار روز",
      "slug": "scrap-pricing-guide",
      "excerpt": "بررسی سریع عوامل تعیین قیمت ضایعات",
      "content": "<p>متن کامل مقاله...</p>",
      "status": "PUBLISHED",
      "publishedAt": "2026-04-23T09:00:00.000Z",
      "isFeatured": true,
      "seoTitle": "راهنمای قیمت گذاری ضایعات آهن",
      "seoDescription": "آموزش کامل قیمت گذاری ضایعات آهن برای فروشندگان",
      "seoTags": ["ضایعات", "آهن", "قیمت"],
      "category": {
        "id": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
        "name": "بازار و تحلیل",
        "slug": "market-analysis",
        "isActive": true
      },
      "coverImageFile": {
        "id": "0d8f6db1-f825-4dca-9376-cf5108848cb8",
        "publicPath": "/uploads/blog/cover-1.jpg"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

## 2) مشاهده مقاله تکی با id

`GET /client/blog/posts/:id`

### نمونه

```http
GET /api/client/blog/posts/f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0
```

### پاسخ موفق

با `ResponseInterceptor` استاندارد پروژه، بدنه پاسخ موفق:

```json
{
  "success": true,
  "data": {
    "id": "f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0",
    "createdAt": "2026-04-23T08:00:00.000Z",
    "updatedAt": "2026-04-23T09:00:00.000Z",
    "title": "راهنمای قیمت گذاری ضایعات آهن",
    "subtitle": "فاکتورهای موثر در بازار روز",
    "slug": "scrap-pricing-guide",
    "excerpt": "بررسی سریع عوامل تعیین قیمت ضایعات",
    "content": "<p>متن کامل مقاله...</p>",
    "categoryId": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
    "status": "PUBLISHED",
    "isFeatured": true,
    "coverImageFileId": "0d8f6db1-f825-4dca-9376-cf5108848cb8",
    "publishedAt": "2026-04-23T09:00:00.000Z",
    "seoTitle": "راهنمای قیمت گذاری ضایعات آهن",
    "seoDescription": "آموزش کامل قیمت گذاری ضایعات آهن برای فروشندگان",
    "seoTags": ["ضایعات", "آهن", "قیمت"],
    "authorAdminId": "5e4f616e-cdc1-4f15-9c82-d684d5c8cd31",
    "author": {
      "id": "5e4f616e-cdc1-4f15-9c82-d684d5c8cd31",
      "firstName": "علی",
      "lastName": "محمدی",
      "avatarPath": "/uploads/avatars/1745394000000-avatar.jpg"
    },
    "category": {
      "id": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
      "createdAt": "2026-04-20T08:00:00.000Z",
      "updatedAt": "2026-04-20T08:00:00.000Z",
      "name": "بازار و تحلیل",
      "slug": "market-analysis",
      "description": "محتوای تحلیلی بازار",
      "isActive": true,
      "seoTitle": "تحلیل بازار ضایعات",
      "seoDescription": "اخبار و تحلیل تخصصی بازار ضایعات",
      "seoTags": ["تحلیل", "بازار", "ضایعات"],
      "parentId": null
    },
    "coverImageFile": {
      "id": "0d8f6db1-f825-4dca-9376-cf5108848cb8",
      "createdAt": "2026-04-23T07:58:00.000Z",
      "updatedAt": "2026-04-23T07:58:00.000Z",
      "originalName": "cover.jpg",
      "fileName": "1745395080000-cover.jpg",
      "mimeType": "image/jpeg",
      "size": 245678,
      "diskPath": "uploads/blog/1745395080000-cover.jpg",
      "publicPath": "/uploads/blog/1745395080000-cover.jpg",
      "bucket": "blog"
    }
  },
  "timestamp": "2026-04-23T09:10:00.000Z"
}
```

### خطاها

- `404` اگر مقاله منتشر نشده باشد یا id وجود نداشته باشد
- `400` اگر ورودی query معتبر نباشد

> در خروجی پابلیک تک‌مقاله، اطلاعات نویسنده به‌صورت امن و خلاصه داخل `author` برمی‌گردد و اطلاعات حساس (مثل `phone`, `email`, `permissions`, ...) ارسال نمی‌شود.

---

## 3) مقالات مرتبط با یک مقاله

`GET /client/blog/posts/:id/related`

- مقاله مبنا باید پابلیک قابل نمایش باشد (`PUBLISHED` + `publishedAt` + دسته فعال).
- خود مقاله جاری از خروجی حذف می‌شود.
- منطق شباهت: **دسته‌بندی یا تگ‌ها** (OR).

### نمونه

```http
GET /api/client/blog/posts/f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0/related?page=1&limit=4
```

### پاسخ

ساختار پاسخ مثل لیست مقالات است (`data` + `meta`).

---

## 4) دسته‌بندی‌های مقالات (پابلیک)

### 4.1) لیست دسته‌بندی‌های فعال

`GET /client/blog/categories`

- پابلیک (بدون توکن)
- فقط دسته‌بندی‌های فعال برمی‌گردد (`isActive = true`)
- خروجی صفحه‌بندی دارد (`data` + `meta`)

#### Query Params (اختیاری)

- `page`, `limit`
- `sortBy`, `sortOrder`
- `name`
- `slug`
- `parentId`
- `seoTitle`
- `seoDescription`
- `seoTag`

> حتی اگر `isActive` در query بفرستی، در endpoint پابلیک خروجی همیشه فقط active است.

#### نمونه

```http
GET /api/client/blog/categories?page=1&limit=20&sortBy=name&sortOrder=asc
```

### 4.2) دریافت تکی دسته‌بندی

`GET /client/blog/categories/:id`

#### نمونه

```http
GET /api/client/blog/categories/7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3
```
