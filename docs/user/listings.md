# مستندات API آگهی (Listings)

> **Base URL:** `http://localhost:4000/api`

این مستند کاملا با پیاده سازی فعلی ماژول `listings` همگام است.

---

## وضعیت آگهی

آگهی فقط یکی از این وضعیت ها را دارد:

- `PENDING` (در انتظار بررسی)
- `APPROVED` (تایید شده)
- `REJECTED` (رد شده)

وقتی ادمین آگهی را رد می کند، `rejectReason` ذخیره می شود و کاربر در `GET /api/listings/my` آن را می بیند.

---

## پیش نیاز فرم ثبت آگهی (کلاینت)

قبل از ارسال `POST /api/listings` این دو API را بزنید:

### 1) دریافت دسته بندی های فعال

`GET /api/client/categories`

- عمومی (بدون توکن)
- خروجی: درخت دسته های فعال

### 2) دریافت اتریبیوت های دسته بندی انتخاب شده

`GET /api/client/categories/:categoryId/attributes`

- عمومی (بدون توکن)
- خروجی: اتریبیوت ها + `options` برای نوع `SELECT`

---

## API های کاربر (ListingsController)

> مسیرها زیر `/api/listings` هستند.

### ایجاد آگهی

`POST /api/listings`  
**Auth:** لازم است (`Bearer accessToken`)

نمونه بدنه:

```json
{
  "title": "خرید ضایعات آهن",
  "type": "BUY",
  "categoryId": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
  "quantity": 25.5,
  "unit": "ton",
  "description": "پرداخت نقدی",
  "province": "تهران",
  "city": "تهران",
  "priceType": "NEGOTIABLE",
  "priceAmount": null,
  "currency": "IRR"
}
```

نکته:
- اگر `priceType = FIXED` باشد، `priceAmount` اجباری است.

پاسخ موفق: آبجکت آگهی با وضعیت اولیه `PENDING`.

---

### مشاهده آگهی های خود کاربر

`GET /api/listings/my`  
**Auth:** لازم است

خروجی:
- همه آگهی های کاربر جاری (هر وضعیتی)
- شامل `rejectReason` برای آگهی های رد شده
- شامل `provinceName` و `cityName` (نام استان/شهر) به‌صورت human-readable

Query Params اختیاری:
- `type` (`BUY` یا `SELL`)
- `status` (`PENDING` یا `APPROVED` یا `REJECTED`)
- `status` (`PENDING` یا `APPROVED` یا `REJECTED`)

نمونه:
`GET /api/listings/my?type=SELL`

مثال دیگر:
`GET /api/listings/my?type=SELL&status=PENDING`

---

### مشاهده همه آگهی‌های کاربر (alias)

`GET /api/listings/my/all`  
**Auth:** لازم است

خروجی:
- همه آگهی‌های کاربر جاری (صرف نظر از وضعیت `PENDING` / `APPROVED` / `REJECTED` و همچنین وضعیت‌های غیرفعال/غیرمنتشر که در لیست‌شدن فیلتر نمی‌شوند)
- شامل `rejectReason` برای آگهی‌های رد شده
- شامل `provinceName` و `cityName` (نام استان/شهر) به‌صورت human-readable

Query Params اختیاری:
- `type` (`BUY` یا `SELL`)
- `status` (`PENDING` یا `APPROVED` یا `REJECTED`)

---

### مشاهده همه آگهی ها (عمومی)

`GET /api/listings`  
**Auth:** لازم نیست

فقط آگهی های `APPROVED` برگردانده می شوند.

Query Params اختیاری:
- `type` (`BUY` یا `SELL`)
- `categoryId`
- `city`
- `province`
- `page` (پیش فرض `1`)
- `limit` (پیش فرض `10`, حداکثر `100`)

پاسخ:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

### ویرایش آگهی

`PATCH /api/listings/:id`  
**Auth:** لازم است

- فقط صاحب آگهی اجازه ویرایش دارد.
- بعد از ویرایش، وضعیت دوباره `PENDING` می شود.
- `rejectReason` پاک می شود تا آگهی دوباره بررسی شود.

---

### حذف آگهی

`DELETE /api/listings/:id`  
**Auth:** لازم است

- فقط صاحب آگهی اجازه حذف دارد.

پاسخ موفق:

```json
{
  "success": true
}
```

---

## API های ادمین (AdminListingsController)

> مسیرها زیر `/api/admin/listings` هستند.  
> این APIها نیاز به توکن ادمین دارند.

### مشاهده همه آگهی ها برای ادمین

`GET /api/admin/listings`  
**Auth:** ادمین

- همه وضعیت ها (`PENDING`, `APPROVED`, `REJECTED`) برمی گردند.
- اطلاعات مالک (`owner`) و دسته (`category`) هم برمی گردد.

Query Params اختیاری:
- `type`
- `categoryId`
- `city`
- `province`
- `page`
- `limit`

---

### تایید آگهی

`PATCH /api/admin/listings/:id/approve`  
**Auth:** ادمین

اثر:
- `status = APPROVED`
- `rejectReason = null`
- `reviewedAt` ست می شود
- `reviewedByAdminId` ست می شود

---

### رد آگهی (با علت اجباری)

`PATCH /api/admin/listings/:id/reject`  
**Auth:** ادمین

Body:

```json
{
  "reason": "تصاویر یا اطلاعات آگهی ناقص است."
}
```

اثر:
- `status = REJECTED`
- `rejectReason = reason`
- `reviewedAt` ست می شود
- `reviewedByAdminId` ست می شود

---

## خطاهای رایج

- `400` داده نامعتبر (مثل قیمت مقطوع بدون `priceAmount`)
- `401` عدم احراز هویت
- `403` دسترسی غیرمجاز (مثلا ویرایش آگهی دیگران)
- `404` آگهی پیدا نشد

---

## خلاصه مسیرها

### کاربر
- `POST /api/listings`
- `GET /api/listings/my`
- `GET /api/listings`
- `PATCH /api/listings/:id`
- `DELETE /api/listings/:id`

### ادمین
- `GET /api/admin/listings`
- `PATCH /api/admin/listings/:id/approve`
- `PATCH /api/admin/listings/:id/reject`

### کلاینت (دسته بندی / اتریبیوت)
- `GET /api/client/categories`
- `GET /api/client/categories/:categoryId/attributes`
