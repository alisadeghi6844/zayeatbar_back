# مستندات API وبلاگ (ادمین)

> **Base URL:** `http://localhost:4000/api`  
> تمام مسیرهای این فایل نیاز به `Authorization: Bearer <adminToken>` دارند.

---

## خلاصه مسیرها

- `POST /admin/blog/posts`
- `GET /admin/blog/posts`
- `GET /admin/blog/posts/:id`
- `PATCH /admin/blog/posts/:id`
- `PATCH /admin/blog/posts/:id/publish`
- `PATCH /admin/blog/posts/:id/unpublish`
- `DELETE /admin/blog/posts/:id`

---

## 1) ایجاد مقاله

`POST /admin/blog/posts`  
`Content-Type: multipart/form-data`

### فیلدها

- `title` (string, required)
- `subtitle` (string, optional)
- `slug` (string, optional, unique) — اگر نفرستی، بک‌اند از روی `title` می‌سازد
- `excerpt` (string, optional)
- `content` (string, required) — خروجی ادیتور (HTML/Markdown)
- `categoryId` (uuid, required)
- `status` (`DRAFT | PUBLISHED | ARCHIVED`, optional)
- `isFeatured` (boolean, optional)
- `seoTitle` (string, optional)
- `seoDescription` (string, optional)
- `seoTags` (string[], optional)
- `coverImage` (file, optional)
- `coverImageFileId` (uuid, optional)

### نمونه پاسخ موفق

```json
{
  "id": "f1be59dd-1887-4f86-b6db-1fdb1f8cb8f0",
  "title": "راهنمای قیمت گذاری ضایعات آهن",
  "subtitle": "فاکتورهای موثر در بازار روز",
  "slug": "scrap-pricing-guide",
  "excerpt": "بررسی سریع عوامل تعیین قیمت ضایعات",
  "content": "<p>متن کامل مقاله...</p>",
  "categoryId": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
  "status": "DRAFT",
  "isFeatured": false,
  "coverImageFileId": "0d8f6db1-f825-4dca-9376-cf5108848cb8",
  "publishedAt": null,
  "seoTitle": "راهنمای قیمت گذاری ضایعات آهن",
  "seoDescription": "آموزش کامل قیمت گذاری ضایعات آهن برای فروشندگان",
  "seoTags": ["ضایعات", "آهن", "قیمت"],
  "authorAdminId": "5e4f616e-cdc1-4f15-9c82-d684d5c8cd31",
  "createdAt": "2026-04-23T08:00:00.000Z",
  "updatedAt": "2026-04-23T08:00:00.000Z",
  "category": {
    "id": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
    "name": "بازار و تحلیل",
    "slug": "market-analysis",
    "isActive": true
  }
}
```

---

## 2) لیست مقالات ادمین

`GET /admin/blog/posts`

### Query Params (همه اختیاری)

- `page`, `limit`
- `sortBy`, `sortOrder`
- `search`
- `title`, `subtitle`, `slug`
- `categoryId`, `categorySlug`
- `status`
- `isFeatured`
- `seoTitle`, `seoDescription`, `seoTag`
- `createdFrom`, `createdTo`
- `publishedFrom`, `publishedTo`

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
GET /api/admin/blog/posts?search=قیمت&status=PUBLISHED&isFeatured=true&categorySlug=market&seoTag=ضایعات&page=1&limit=20&sortBy=publishedAt&sortOrder=desc
```

### نمونه پاسخ

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

## 3) دریافت تکی مقاله

`GET /admin/blog/posts/:id`

`id` باید UUID معتبر باشد.

---

## 4) ویرایش مقاله

`PATCH /admin/blog/posts/:id`  
`Content-Type: multipart/form-data`

همه فیلدهای ایجاد مقاله قابل ویرایش هستند. اگر `status` به `PUBLISHED` تغییر کند و قبلا منتشر نشده باشد، `publishedAt` ست می‌شود؛ اگر `status` غیر از `PUBLISHED` شود، `publishedAt` پاک می‌شود.

---

## 5) انتشار / لغو انتشار

- `PATCH /admin/blog/posts/:id/publish`
- `PATCH /admin/blog/posts/:id/unpublish`

---

## 6) حذف مقاله

`DELETE /admin/blog/posts/:id`

پاسخ:

```json
{
  "success": true
}
```

---

## خطاهای رایج

- `400` داده نامعتبر یا slug تکراری
- `401` توکن نامعتبر/نبود توکن
- `403` دسترسی غیرادمین
- `404` مقاله یا دسته‌بندی پیدا نشد
