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
  "province": "a1b2c3d4-e5f6-4789-a012-3456789abcd",
  "city": "b2c3d4e5-f6a7-4890-b123-456789abcdef",
  "priceType": "NEGOTIABLE",
  "priceAmount": null,
  "currency": "IRR"
}
```

نکته:
- اگر `priceType = FIXED` باشد، `priceAmount` اجباری است.
- **`province`** و **`city`** باید **شناسهٔ (UUID)** باشند — همان فیلد `id` که از `GET /api/provinces` و `GET /api/cities` می‌گیرید؛ **نام** استان یا شهر قابل قبول نیست.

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
- `sort` — `NEWEST` | `OLDEST` | `PRICE_DESC` | `PRICE_ASC` (همان جدول بخش لیست عمومی)

نمونه:
`GET /api/listings/my?type=SELL`

مثال دیگر:
`GET /api/listings/my?type=SELL&status=PENDING`

مرتب‌سازی:
`GET /api/listings/my?sort=OLDEST`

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
- `sort` — مثل `GET /api/listings/my`

---

### مشاهده همه آگهی ها (عمومی — کاتالوگ بدون ورود)

`GET /api/listings`  
**Auth:** اجباری نیست. اگر **`Authorization: Bearer`** معتبر نفرستی:
- فیلد **`owner`** روی هیچ آیتم در `data` نیست (در کوئری لیست عمومی هم لود نمی‌شود).
- فیلد **`contactPhone`** هم روی آگهی برای مهمان برنمی‌گردد (شمارهٔ تماس مرتبط با آگهی فقط برای کاربر لاگین‌شده دیده می‌شود).

با توکن کاربر معتبر، هر آگهی می‌تواند **`owner`** (شامل `phone` حساب کاربر مالک) و در صورت وجود **`contactPhone`** را داشته باشد.

#### آگهی‌های عمومی یک کاربر خاص

برای دیدن فقط آگهی‌های تأییدشده و فعال و غیرمنقضیٔ یک شخص:

```http
GET /api/listings?ownerId=<uuid-کاربر-در-users>&page=1&limit=20
```

`ownerId` همان **`id`** کاربر است (مثلاً از پروفایل عمومی یا لیست خریداران/فروشندگان).

فقط آگهی هایی که **برای کاربر عادی قابل نمایش** هستند برمی‌گردند:

- `status = APPROVED`
- `isActive = true`
- `expiresAt` در آینده (آگهی منقضی‌شده حذف می‌شود)

برای فیلتر، **`province`** و **`city`** را به‌صورت **همان شناسهٔ (UUID)** بفرستید که در بدنهٔ آگهی ذخیره شده (خروجی `GET /api/provinces` / `GET /api/cities`، فیلد `id`)؛ با **نام** استان یا شهر فیلتر نکنید.

در هر آیتم لیست، علاوه بر `province` و `city`، فیلدهای **`provinceName`** و **`cityName`** (نام خوانا برای UI) هم برگردانده می‌شوند — همان منطق سرویس مکان که در آگهی‌های من استفاده می‌شود.

#### Query Params (فیلتر — همه اختیاری)

| پارامتر | توضیح |
|---------|--------|
| `type` | نوع آگهی: `BUY` یا `SELL` |
| `priceType` | نوع قیمت: `FIXED`، `NEGOTIABLE`، `BARTER` |
| `categoryId` | UUID دسته‌بندی |
| `ownerId` | UUID مالک آگهی (`users.id`) — فقط آگهی‌های همان شخص در همین لیست عمومی |
| `province` | شناسهٔ استان (UUID) — مطابق `id` در `GET /api/provinces` |
| `city` | شناسهٔ شهر (UUID) — مطابق `id` در `GET /api/cities` |
| `title` | جستجوی زیررشته در عنوان (بدون حساسیت به حروف؛ `ILIKE`) |
| `unit` | واحد مقدار: `TON`، `KILOGRAM`، `NUMBER` |
| `priceUnit` | واحد قیمت: برای `unit=KILOGRAM` → `TOMAN_PER_KILOGRAM`؛ برای `unit=TON` → `TOMAN_PER_TON`، `DOLLAR_PER_TON`، `EURO_PER_TON`؛ برای `unit=NUMBER` → `TOMAN_PER_NUMBER`، `DOLLAR_PER_NUMBER`، `EURO_PER_NUMBER` (فقط وقتی `priceType=FIXED` باید با `unit` هم‌خوان باشد) |
| `currency` | ارز (مثلاً `IRR`) — تطبیق دقیق |
| `isFeatured` | `true` فقط آگهی‌های ویژه؛ `false` فقط غیرویژه |
| `minPrice` | حداقل `priceAmount` (فقط آگهی‌هایی که مبلغ عددی دارند) |
| `maxPrice` | حداکثر `priceAmount` (همان شرط) |
| `page` | شماره صفحه (پیش‌فرض `1`) |
| `limit` | تعداد در صفحه (پیش‌فرض `10`، حداکثر `100`) |
| `sort` | مرتب‌سازی — یکی از: `NEWEST`، `OLDEST`، `PRICE_DESC`، `PRICE_ASC` (جزئیات و نمونه‌ها پایین) |

#### مرتب‌سازی (`sort`)

| مقدار | معنی |
|--------|------|
| `NEWEST` | جدیدترین بر اساس زمان ایجاد (`createdAt` نزولی) — **پیش‌فرض** اگر پارامتر نفرستید |
| `OLDEST` | قدیمی‌ترین بر اساس زمان ایجاد (`createdAt` صعودی) |
| `PRICE_DESC` | گران‌ترین: بر اساس `priceAmount` نزولی؛ آگهی بدون مبلغ در **انتها** |
| `PRICE_ASC` | ارزان‌ترین: بر اساس `priceAmount` صعودی؛ آگهی بدون مبلغ در **انتها** |

نمونه‌های **`GET /api/listings`**:

```http
GET /api/listings?sort=NEWEST&page=1&limit=20
```

```http
GET /api/listings?sort=OLDEST&page=1&limit=20
```

```http
GET /api/listings?sort=PRICE_DESC&page=1&limit=20
```

```http
GET /api/listings?sort=PRICE_ASC&page=1&limit=20
```

همان پارامتر **`sort`** برای **`GET /api/listings/my`** و **`GET /api/listings/my/all`** هم معتبر است، مثلاً:

```http
GET /api/listings/my?sort=PRICE_ASC&status=APPROVED
```

#### پارامترهایی که در این endpoint نادیده گرفته می‌شوند

فیلدهای `status`، `expired`، `createdFrom`، `createdTo` در DTO برای **لیست ادمین / آگهی‌های من** هستند؛ در **`GET /api/listings` عمومی** اعمال نمی‌شوند (لیست عمومی همیشه همان قوانین تأیید/فعال/انقضا را دارد).

#### پاسخ

بدنهٔ پاسخ داخل **`data`** آرایهٔ آگهی‌ها و **`meta`** صفحه‌بندی است (با اینترسپتور استاندارد، کل پاسخ داخل `success` / `data` / `timestamp` است):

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

#### نمونه درخواست

```http
GET /api/listings?type=BUY&categoryId=f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69&province=a1b2c3d4-e5f6-4789-a012-3456789abcd&city=b2c3d4e5-f6a7-4890-b123-456789abcdef&title=آهن&priceType=FIXED&minPrice=1000000&maxPrice=50000000&page=1&limit=20
```

---

### مشاهده یک آگهی (عمومی)

`GET /api/listings/:id`  
**Auth:** اجباری نیست؛ اگر **`Authorization: Bearer`** با توکن دسترسی معتبر کاربر بفرستی، فیلد **`owner`** (اطلاعات ثبت‌کننده، شامل **`phone`** حساب کاربر) و در صورت وجود **`contactPhone`** می‌آیند؛ بدون لاگین معتبر، **`owner`** و **`contactPhone`** در پاسخ نیستند (فقط `ownerId` روی خود آگهی می‌ماند).

- فقط اگر آگهی `APPROVED`، `isActive` و هنوز منقضی نشده باشد برمی‌گردد؛ در غیر این صورت `404`.
- مثل لیست عمومی، **`provinceName`** و **`cityName`** در پاسخ هست.
- فیلد **`isExpired`** روی آگهی محاسبه می‌شود (`true` اگر آگهی تأیید شده باشد ولی `expiresAt` گذشته باشد؛ برای این endpoint عمومی معمولاً `false` است چون آگهی منقضی از لیست حذف می‌شود).

#### قالب کلی پاسخ موفق (کل بدنهٔ HTTP)

با **ResponseInterceptor** استاندارد پروژه، بدنهٔ موفق همیشه این ساختار را دارد؛ آگهی داخل **`data`** است:

```json
{
  "success": true,
  "data": { },
  "timestamp": "2026-04-19T12:34:56.789Z"
}
```

در ادامه، فقط مقدار **`data`** (یک آبجکت آگهی) به‌صورت کامل آمده است. مقادیر نمونه‌اند؛ UUIDها و تاریخ‌ها با دادهٔ واقعی عوض می‌شوند.

#### پاسخ کامل `data` — بدون Bearer (مهمان؛ بدون `owner`)

```json
{
  "id": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
  "createdAt": "2026-04-10T08:00:00.000Z",
  "updatedAt": "2026-04-11T10:00:00.000Z",
  "title": "خرید ضایعات آهن",
  "type": "BUY",
  "status": "APPROVED",
  "ownerId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "categoryId": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
  "quantity": "90",
  "unit": "TON",
  "description": "توضیح آگهی",
  "province": "5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f",
  "city": "070d0f4a-6f59-4ebf-8c2e-308f26436778",
  "provinceName": "تهران",
  "cityName": "تهران",
  "priceType": "FIXED",
  "priceAmount": 8500000,
  "priceUnit": "TOMAN_PER_KILOGRAM",
  "currency": "IRR",
  "isFeatured": false,
  "isActive": true,
  "viewsCount": 12,
  "contactsCount": 1,
  "sortScore": 0,
  "publishedAt": "2026-04-11T09:00:00.000Z",
  "expiresAt": "2026-04-18T09:00:00.000Z",
  "rejectReason": null,
  "reviewedAt": "2026-04-11T09:00:00.000Z",
  "reviewedByAdminId": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "isExpired": false,
  "category": {
    "id": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "name": "آهن",
    "imageFileId": null,
    "isActive": true,
    "parentId": null
  },
  "media": [
    {
      "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
      "createdAt": "2026-04-10T08:05:00.000Z",
      "updatedAt": "2026-04-10T08:05:00.000Z",
      "listingId": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
      "fileId": "d4e5f6a7-b8c9-0123-def0-234567890123",
      "mediaType": "IMAGE",
      "isPrimary": true,
      "order": 0,
      "file": {
        "id": "d4e5f6a7-b8c9-0123-def0-234567890123",
        "createdAt": "2026-04-10T08:05:00.000Z",
        "updatedAt": "2026-04-10T08:05:00.000Z",
        "originalName": "photo.png",
        "fileName": "1776576912726-56152175-e9da-4a51-90ee-aaf09ace6c20.png",
        "mimeType": "image/png",
        "size": 245678,
        "diskPath": "uploads/listing-images/1776576912726-56152175-e9da-4a51-90ee-aaf09ace6c20.png",
        "publicPath": "/uploads/listing-images/1776576912726-56152175-e9da-4a51-90ee-aaf09ace6c20.png",
        "bucket": "listing-images"
      }
    }
  ],
  "attributes": [
    {
      "id": "e5f6a7b8-c9d0-1234-ef01-345678901234",
      "createdAt": "2026-04-10T08:10:00.000Z",
      "updatedAt": "2026-04-10T08:10:00.000Z",
      "listingId": "f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
      "attributeId": "f6a7b8c9-d0e1-2345-f012-456789012345",
      "optionId": "a7b8c9d0-e1f2-3456-0123-567890123456",
      "valueText": null,
      "valueNumber": null,
      "valueBoolean": null,
      "valueJson": null,
      "attribute": {
        "id": "f6a7b8c9-d0e1-2345-f012-456789012345",
        "createdAt": "2026-01-02T00:00:00.000Z",
        "updatedAt": "2026-01-02T00:00:00.000Z",
        "categoryId": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
        "name": "درجه خلوص",
        "key": "purity",
        "type": "SELECT",
        "isRequired": false,
        "isFilterable": false,
        "order": 0
      },
      "option": {
        "id": "a7b8c9d0-e1f2-3456-0123-567890123456",
        "createdAt": "2026-01-02T00:00:00.000Z",
        "updatedAt": "2026-01-02T00:00:00.000Z",
        "attributeId": "f6a7b8c9-d0e1-2345-f012-456789012345",
        "label": "درجه یک",
        "value": "grade1"
      }
    }
  ]
}
```

**یادداشت‌ها:**

- **`type`:** `BUY` | `SELL`
- **`status`:** در این endpoint در حالت موفق عملاً `APPROVED` است.
- **`unit`:** مقدار enum واحد مقدار (مثل `TON`، `KILOGRAM`، `NUMBER`) — دقیقاً همان مقادیر بک‌اند.
- **`priceType`:** `FIXED` | `NEGOTIABLE` | `BARTER`
- **`priceUnit`:** وقتی `priceType` غیر از `FIXED` است معمولاً `null` است؛ برای `FIXED` باید با `unit` هم‌خوان باشد (مثال: `NUMBER` → `TOMAN_PER_NUMBER` و غیره).
- **`media`:** ممکن است خالی `[]` باشد؛ برای ویدیو `mediaType` برابر `VIDEO` است (ساختار مشابه با `file`).
- **`attributes`:** اگر آگهی بدون اتریبیوت ذخیره شده باشد `[]` است؛ برای مقادیر متنی/عددی، `valueText` یا `valueNumber` (به‌صورت رشته در JSON) یا `valueBoolean` / `valueJson` پر می‌شود و ممکن است `option` برابر `null` باشد.
- **`category`:** در این relation معمولاً `imageFile`، `imagePath`، `children` و … لود نمی‌شوند مگر در کوئری دیگر؛ در خروجی ممکن است اصلاً نیامده باشند (مثل نمونهٔ بالا).

#### پاسخ کامل `data` — با Bearer معتبر (اضافه شدن `owner`)

همان آبجکت بالا به‌اضافهٔ فیلد **`owner`** (آبجکت کاربر). **`password` در دیتابیس `select: false` است و در خروجی نمی‌آید.** نمونه:

```json
"owner": {
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "createdAt": "2025-06-01T00:00:00.000Z",
  "updatedAt": "2026-04-01T12:00:00.000Z",
  "phone": "09121234567",
  "email": null,
  "avatarFileId": null,
  "firstName": "علی",
  "lastName": "محمدی",
  "userType": "INDIVIDUAL",
  "companyName": null,
  "companyNationalId": null,
  "role": null,
  "marketSide": null,
  "isVerified": true,
  "isActive": true,
  "isBanned": false,
  "systemRole": "USER",
  "permissions": null,
  "province": null,
  "city": null,
  "lastLoginAt": "2026-04-18T10:00:00.000Z",
  "lastLoginIp": "192.168.1.1",
  "deletedAt": null
}
```

(در صورت لود شدن `avatarFile` به‌عنوان relation، آبجکت فایل مشابه `media[].file` می‌تواند داخل `owner` بیاید؛ در سناریوی معمول فقط `avatarFileId` کافی است.)

#### پاسخ خطا — `404` (آگهی برای عمومی موجود نیست)

با **HttpExceptionFilter** پروژه، بدنهٔ JSON خطا شبیه این است (وضعیت HTTP همان `404`):

```json
{
  "success": false,
  "statusCode": 404,
  "timestamp": "2026-04-19T12:34:56.789Z",
  "path": "/api/listings/f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4",
  "method": "GET",
  "message": "Listing not found"
}
```

---

### آگهی‌های مرتبط با یک آگهی

`GET /api/listings/:id/related`

**Auth:** اختیاری — مثل لیست/جزئیات عمومی: بدون Bearer فیلدهای **`owner`** و **`contactPhone`** در هر آیتم نیستند؛ با Bearer معتبر می‌توانند برگردند.

- فقط آگهی‌های پابلیک معتبر برمی‌گردند (`APPROVED` + `isActive=true` + `expiresAt` معتبر).
- خود آگهی جاری از نتایج حذف می‌شود.
- منطق شباهت با امتیازدهی ترکیبی انجام می‌شود:
  - دسته‌بندی مشابه
  - نوع آگهی مشابه (`BUY/SELL`)
  - شهر و استان مشابه
  - نوع قیمت مشابه
  - در قیمت FIXED، نزدیکی بازه قیمت (تقریبی)

#### Query Params

- `page` (پیش‌فرض `1`)
- `limit` (پیش‌فرض `8`، حداکثر `50`)

#### نمونه

```http
GET /api/listings/e1b31b59-4b6f-402f-8087-02c253c35ea9/related?page=1&limit=8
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
- `GET /api/listings/:id`
- `GET /api/listings/:id/related`
- `PATCH /api/listings/:id`
- `DELETE /api/listings/:id`

### ادمین
- `GET /api/admin/listings`
- `PATCH /api/admin/listings/:id/approve`
- `PATCH /api/admin/listings/:id/reject`

### کلاینت (دسته بندی / اتریبیوت)
- `GET /api/client/categories`
- `GET /api/client/categories/:categoryId/attributes`
