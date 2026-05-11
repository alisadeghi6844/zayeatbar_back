# مدیریت آگهی‌ها (ادمین) — مستندات API

> **Base URL:** `http://your-domain.com/api`
>  
> **Content-Type:** `application/json`
>  
> همه اندپوینت‌های این فایل نیاز به هدر `Authorization: Bearer <adminAccessToken>` دارند.

---

## فهرست اندپوینت‌ها

| روش    | آدرس                              | توضیح |
|--------|-----------------------------------|-------|
| `GET`  | `/api/admin/listings`             | دریافت لیست همه آگهی‌ها (همه وضعیت‌ها) |
| `POST` | `/api/admin/listings`             | ثبت آگهی به نام یک کاربر (**فقط SUPER_ADMIN**، `multipart/form-data` + `ownerId`) |
| `PATCH`| `/api/admin/listings/:id`         | ویرایش کامل آگهی توسط ادمین |
| `PATCH`| `/api/admin/listings/:id/approve` | تایید آگهی |
| `PATCH`| `/api/admin/listings/:id/reject`  | رد آگهی با دلیل |

---

## ۰) `POST /api/admin/listings` — ثبت آگهی برای کاربر (سوپر ادمین)

همان فیلدهای **`POST /api/listings`** به‌اضافه **`ownerId`** (UUID مالک آگهی).  
**دسترسی:** فقط **`SUPER_ADMIN`** (`403` برای ادمین معمولی).

```http
POST /api/admin/listings
Authorization: Bearer <superAdminAccessToken>
Content-Type: multipart/form-data
```

فیلدهای فرم مثل ثبت عادی کاربر + **`ownerId`** + در صورت نیاز **`images[]`**.

---

## 1) `GET /api/admin/listings`

دریافت آگهی‌ها برای پنل ادمین با امکان فیلتر و صفحه‌بندی.

### Query Params (اختیاری)

| پارامتر | نوع | توضیح |
|---------|-----|-------|
| `type` | `BUY \| SELL` | نوع آگهی |
| `categoryId` | UUID | فیلتر بر اساس دسته‌بندی |
| `province` | UUID | فیلتر بر اساس شناسه استان |
| `city` | UUID | فیلتر بر اساس شناسه شهر |
| `page` | number | شماره صفحه (پیش‌فرض: `1`) |
| `limit` | number | تعداد آیتم در صفحه (پیش‌فرض: `10`، حداکثر `100`) |
| `title` | string | جستجو در عنوان (زیررشته، بدون حساسیت به حروف) |
| `createdFrom` | ISO date | از تاریخ **ایجاد** آگهی (شامل همان روز از نیمه‌شب) |
| `createdTo` | ISO date | تا تاریخ **ایجاد** آگهی (شامل تا آخر همان روز) |
| `sort` | `NEWEST` \| `OLDEST` \| `PRICE_DESC` \| `PRICE_ASC` | مرتب‌سازی لیست (پیش‌فرض: `NEWEST`). برای قیمت، آگهی بدون `priceAmount` در انتهای لیست |

### نمونه درخواست

```http
GET /api/admin/listings?page=1&limit=10&type=SELL&province=5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f
Authorization: Bearer <adminAccessToken>
```

فیلتر بازهٔ تاریخ **ایجاد** (`createdAt`):

```http
GET /api/admin/listings?createdFrom=2026-04-01&createdTo=2026-04-17&page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

می‌توانی فقط یکی از `createdFrom` یا `createdTo` را بفرستی. فرمت‌ها مثل `2026-04-01` یا `2026-04-17T12:00:00.000Z` قابل قبول است.

### نمونه‌های مرتب‌سازی (`sort`)

```http
GET /api/admin/listings?sort=NEWEST&page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

```http
GET /api/admin/listings?sort=OLDEST&page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

```http
GET /api/admin/listings?sort=PRICE_DESC&page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

```http
GET /api/admin/listings?sort=PRICE_ASC&page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

### پاسخ موفق — `200 OK`

```json
{
  "data": [
    {
      "id": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
      "title": "فروش ضایعات آلومینیوم",
      "type": "SELL",
      "status": "PENDING",
      "categoryId": "5b5ddbf1-f17e-40d7-b2b6-e785f69b2334",
      "ownerId": "7a8d3774-49a4-4cb7-8fbe-b38dff49f18d",
      "quantity": "20.000",
      "unit": "KILOGRAM",
      "province": "5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f",
      "city": "070d0f4a-6f59-4ebf-8c2e-308f26436778",
      "priceType": "FIXED",
      "priceAmount": 8500000,
      "priceUnit": "TOMAN_PER_KILOGRAM",
      "currency": "IRR",
      "rejectReason": null,
      "media": [
        {
          "id": "0c2c1300-cc9f-4a9d-9656-8f6ce7d85fa4",
          "fileId": "f9029d30-1b32-4cd3-afdc-924547863b67",
          "mediaType": "IMAGE",
          "isPrimary": true,
          "order": 0,
          "file": {
            "id": "f9029d30-1b32-4cd3-afdc-924547863b67",
            "publicPath": "/uploads/listing-images/1713245030123-....jpg"
          }
        }
      ],
      "createdAt": "2026-04-16T09:20:00.000Z",
      "updatedAt": "2026-04-16T09:20:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 27,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

> `media` به صورت مرتب برمی‌گردد و تصویر اصلی (`isPrimary=true`) همیشه عضو اول است.

---

## 2) `PATCH /api/admin/listings/:id`

ویرایش آگهی توسط ادمین.  
ادمین می‌تواند همه فیلدهای قابل‌ویرایش آگهی را تغییر دهد (مشابه `UpdateListingDto`):
- اطلاعات پایه: `title`, `type`, `categoryId`, `quantity`, `unit`, `description`
- موقعیت: `province`, `city` (هر دو UUID)
- قیمت: `priceType`, `priceAmount`, `priceUnit`, `currency`
- ویژگی‌های داینامیک: `attributes`

### مسیر

| پارامتر | نوع | توضیح |
|---------|-----|-------|
| `id` | UUID | شناسه آگهی |

### Request Body (همه فیلدها اختیاری)

```json
{
  "title": "فروش ضایعات آلومینیوم درجه یک",
  "quantity": 25,
  "province": "5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f",
  "city": "070d0f4a-6f59-4ebf-8c2e-308f26436778",
  "priceType": "FIXED",
  "priceAmount": 9100000,
  "priceUnit": "TOMAN_PER_KILOGRAM"
}
```

### پاسخ موفق — `200 OK`

```json
{
  "id": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
  "title": "فروش ضایعات آلومینیوم درجه یک",
  "priceType": "FIXED",
  "priceAmount": 9100000,
  "priceUnit": "TOMAN_PER_KILOGRAM",
  "updatedAt": "2026-04-16T11:25:00.000Z"
}
```

> قاعده قیمت: اگر `priceType=FIXED` باشد، `priceAmount` و `priceUnit` اجباری هستند.

---

## 3) `PATCH /api/admin/listings/:id/approve`

تایید آگهی توسط ادمین. وضعیت آگهی به `APPROVED` تغییر می‌کند.

### مسیر

| پارامتر | نوع | توضیح |
|---------|-----|-------|
| `id` | UUID | شناسه آگهی |

### نمونه درخواست

```http
PATCH /api/admin/listings/f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4/approve
Authorization: Bearer <adminAccessToken>
```

### پاسخ موفق — `200 OK`

```json
{
  "id": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
  "status": "APPROVED",
  "rejectReason": null,
  "reviewedAt": "2026-04-16T10:10:00.000Z",
  "reviewedByAdminId": "dd5e4a4f-1d27-4be8-a0cc-9f785215ec66"
}
```

---

## 4) `PATCH /api/admin/listings/:id/reject`

رد آگهی توسط ادمین. دلیل رد باید ارسال شود.

### مسیر

| پارامتر | نوع | توضیح |
|---------|-----|-------|
| `id` | UUID | شناسه آگهی |

### Request Body

```json
{
  "reason": "تصاویر ارسالی مرتبط با عنوان آگهی نیست."
}
```

### قوانین فیلد `reason`

| فیلد | نوع | اجباری | حداقل | حداکثر |
|------|-----|--------|-------|--------|
| `reason` | string | بله | 3 | 1000 |

### پاسخ موفق — `200 OK`

```json
{
  "id": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
  "status": "REJECTED",
  "rejectReason": "تصاویر ارسالی مرتبط با عنوان آگهی نیست.",
  "reviewedAt": "2026-04-16T10:15:00.000Z",
  "reviewedByAdminId": "dd5e4a4f-1d27-4be8-a0cc-9f785215ec66"
}
```

---

## خطاهای رایج

| کد | دلیل |
|----|------|
| `400` | داده ورودی نامعتبر (مثل `reason` کوتاه‌تر از 3 کاراکتر) |
| `401` | توکن ارسال نشده یا معتبر نیست |
| `403` | کاربر دسترسی ادمین ندارد |
| `404` | آگهی یا ادمین پیدا نشد |

---

## نکات کسب‌وکار

- وضعیت‌های قیمت آگهی: `FIXED`، `NEGOTIABLE`، `BARTER`
- اگر `priceType = FIXED` باشد، `priceAmount` و `priceUnit` اجباری هستند.
- مقادیر `priceUnit` (باید با `unit` آگهی هم‌خوان باشد وقتی `priceType=FIXED` است):
  - `unit=KILOGRAM` → `TOMAN_PER_KILOGRAM`
  - `unit=TON` → `TOMAN_PER_TON`، `DOLLAR_PER_TON`، `EURO_PER_TON`
  - `unit=NUMBER` → `TOMAN_PER_NUMBER`، `DOLLAR_PER_NUMBER`، `EURO_PER_NUMBER`
