# مستندات API دسته‌بندی مقالات

> **Base URL:** `http://localhost:4000/api`

---

## مسیرهای ادمین (CRUD کامل)

> همه مسیرهای ادمین نیاز به `Authorization: Bearer <adminToken>` دارند.

- `POST /admin/blog/categories`
- `GET /admin/blog/categories`
- `GET /admin/blog/categories/:id`
- `PATCH /admin/blog/categories/:id`
- `DELETE /admin/blog/categories/:id`

---

## مسیرهای پابلیک

- `GET /client/blog/categories`
- `GET /client/blog/categories/:id`

---

## ساختار دسته‌بندی

- `name` (string, required)
- `slug` (string, optional, unique) — اگر نفرستی، بک‌اند از روی `name` می‌سازد
- `description` (string, optional)
- `isActive` (boolean, optional, default: true)
- `parentId` (uuid, optional)
- `seoTitle` (string, optional)
- `seoDescription` (string, optional)
- `seoTags` (string[], optional)

---

## 1) ایجاد دسته‌بندی

`POST /admin/blog/categories`

### نمونه بدنه

```json
{
  "name": "بازار و تحلیل",
  "slug": "market-analysis",
  "description": "محتوای تحلیلی بازار",
  "isActive": true,
  "parentId": null,
  "seoTitle": "تحلیل بازار ضایعات",
  "seoDescription": "اخبار و تحلیل تخصصی بازار ضایعات",
  "seoTags": ["تحلیل", "بازار", "ضایعات"]
}
```

---

## 2) لیست دسته‌بندی‌ها (ادمین)

`GET /admin/blog/categories`

### Query Params (اختیاری)

- `page`, `limit`
- `sortBy`, `sortOrder`
- `name`
- `slug`
- `isActive`
- `parentId`
- `seoTitle`
- `seoDescription`
- `seoTag`

### فیلدهای مجاز `sortBy`

- `createdAt`
- `updatedAt`
- `name`
- `slug`
- `isActive`

### نمونه درخواست

```http
GET /api/admin/blog/categories?name=تحلیل&isActive=true&seoTag=بازار&page=1&limit=20&sortBy=name&sortOrder=asc
```

### نمونه پاسخ

```json
{
  "data": [
    {
      "id": "7e49c6f0-179e-46ea-89e0-0b17e5a7f7e3",
      "name": "بازار و تحلیل",
      "slug": "market-analysis",
      "description": "محتوای تحلیلی بازار",
      "isActive": true,
      "parentId": null,
      "seoTitle": "تحلیل بازار ضایعات",
      "seoDescription": "اخبار و تحلیل تخصصی بازار ضایعات",
      "seoTags": ["تحلیل", "بازار", "ضایعات"],
      "createdAt": "2026-04-23T08:00:00.000Z",
      "updatedAt": "2026-04-23T08:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

## 3) دریافت تکی

- ادمین: `GET /admin/blog/categories/:id`
- پابلیک: `GET /client/blog/categories/:id`

> در API پابلیک فقط دسته‌بندی‌های فعال عملا در لیست نمایش داده می‌شوند، اما دریافت تکی بر اساس شناسه انجام می‌شود.

---

## 4) ویرایش

`PATCH /admin/blog/categories/:id`

همه فیلدها اختیاری‌اند.  
محدودیت‌ها:
- `slug` نباید تکراری باشد.
- `parentId` نباید خود همان رکورد باشد.

---

## 5) حذف

`DELETE /admin/blog/categories/:id`

قوانین:
- اگر دسته‌بندی فرزند داشته باشد حذف نمی‌شود.
- اگر مقاله‌ای روی این دسته‌بندی ثبت شده باشد حذف نمی‌شود.

پاسخ:

```json
{
  "success": true
}
```

---

## 6) لیست پابلیک دسته‌بندی‌ها

`GET /client/blog/categories`

همان query پارامترهای لیست ادمین را می‌پذیرد، با این تفاوت که همیشه فقط `isActive=true` برگردانده می‌شود.
