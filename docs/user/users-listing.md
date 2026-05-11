# لیست خریداران و فروشندگان — مستندات API

> **Base URL:** `http://your-domain.com/api`
> **Content-Type:** `application/json`

این APIها لیست کاربران خریدار و فروشنده را به صورت صفحه‌بندی شده برمی‌گردانند.

- اگر کاربر **لاگین نباشد**، همچنان می‌تواند این APIها را صدا بزند اما فیلد `phone` در خروجی برنمی‌گردد.
- اگر کاربر **لاگین باشد** (ارسال `Authorization` معتبر)، فیلد `phone` در هر آیتم خروجی برگردانده می‌شود.
- کاربرانی که `marketSide` را مشخص نکرده‌اند، در هیچ‌کدام از لیست‌های خریداران/فروشندگان نمایش داده نمی‌شوند.
- فیلدهای `province` و `city` معمولاً شناسهٔ استان/شهر هستند (همان مقادیر `id` از `GET /api/provinces` و `GET /api/cities`).
- فیلدهای `provinceName` و `cityName` نام فارسی استان و شهر هستند (از روی آن شناسه‌ها محاسبه می‌شوند؛ اگر در پروفایل به‌صورت متن ذخیره شده باشند، در همان فیلدهای نام برمی‌گردند).

---

## `GET /api/users/:id/public`

پروفایل **عمومی** یک کاربر با تمام فیلدهای قابل‌نمایش برای اپلیکیشن کاربر عادی؛ مناسب صفحهٔ «پروفایل فروشنده/خریدار».

- **`createdAt`:** تاریخ عضویت (ثبت حساب در سیستم).
- **`updatedAt`:** آخرین به‌روزرسانی رکورد کاربر.
- **`lastLoginAt`:** آخرین ورود معتبر (در صورت ثبت؛ وگرنه `null`). **آی‌پی ورود در این API برنمی‌گردد.**
- **`businessCategoryIds`:** آرایهٔ زمینه‌های فعالیت (هر آیتم `id` و `name` دستهٔ والد).
- **`description`:** معرفی/توضیح پروفایل؛ اختیاری (تا ۲۰۰۰ کاراکتر)؛ **`null`** اگر تنظیم نشده باشد. برای رسیدن به **`LEVEL_2`** در منطق احراز الزام نیست.
- **`verificationLevel`:** یکی از `LEVEL_1_LOGGED_IN` | `LEVEL_2_PROFILE_COMPLETED` | `LEVEL_3_DOCUMENTS_UPLOADED`.
- **شرکت (`userType = COMPANY`):** فیلدهای `companyName`، `companyNationalId`، `role` (سمت در شرکت) در صورت پر بودن هستند.
- **بدون لاگین:** فیلد **`phone`** را نمی‌گیری؛ بقیهٔ فیلدهای بالا مانند مهمان موجودند.
- **با `Authorization: Bearer` معتبر:** فیلد **`phone`** هم اضافه می‌شود.
- کاربر **غیرفعال** یا **مسدود** → **`404`** (عدم افشای وجود حساب).

برای دلایل امنیتی/حریم خصوصی در همین اندپوینت **وجود ندارد:** کدملی شخص (`nationalCode`)، ایمیل، بیلینگ، `systemRole`، اجازه‌ها، و آی‌پی ورود.

### نمونه درخواست

```http
GET /api/users/a1b2c3d4-e5f6-7890-abcd-ef1234567890/public
```

با لاگین (برای دریافت `phone`):

```http
GET /api/users/a1b2c3d4-e5f6-7890-abcd-ef1234567890/public
Authorization: Bearer <accessToken>
```

### پاسخ موفق — `200 OK` — بدنهٔ `data` (مهمان؛ بدون `phone`)

کل پاسخ HTTP معمولاً داخل لفاف پروژه (`success`، `data`، `timestamp`) است؛ اینجا **فقط مقدار داخل `data`** (کاربر حقوقی نمونه) آمده تا همهٔ فیلدها دیده شوند:

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "avatarPath": "/uploads/avatars/sample-avatar.png",
  "avatar": "/uploads/avatars/sample-avatar.png",
  "firstName": "رضا",
  "lastName": "کریمی",
  "province": "f5c962a2-93e4-46d9-92d4-92d092d049e1",
  "city": "a1e2f3d4-c5b6-4789-a012-bcdef0123456",
  "provinceName": "تهران",
  "cityName": "تهران",
  "userType": "COMPANY",
  "companyName": "شرکت بازیافت آریا",
  "companyNationalId": "10101234567",
  "role": "مدیر فروش",
  "marketSide": "SELLER",
  "businessCategoryIds": [
    {
      "id": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
      "name": "آهن قراضه"
    },
    {
      "id": "b2bbccdd-aaaa-bbbb-cccc-111122223333",
      "name": "پلاستیک"
    }
  ],
  "description": "فعال در خرید و فروش ضایعات صنعتی و انبارداری امن مواد بازیافت.",
  "isVerified": true,
  "verificationLevel": "LEVEL_2_PROFILE_COMPLETED",
  "createdAt": "2025-06-01T08:30:00.000Z",
  "updatedAt": "2026-04-02T14:22:11.000Z",
  "lastLoginAt": "2026-05-01T09:15:00.000Z"
}
```

همان شیء برای **کاربر واقعی با `userType`: `INDIVIDUAL`**؛ معمولاً `companyName`، `companyNationalId` و `role` مقدار `null` اند:

```json
{
  "id": "bbe3c4d5-e6f7-8901-bcde-f23456789012",
  "avatarPath": "/uploads/avatars/person.png",
  "avatar": "/uploads/avatars/person.png",
  "firstName": "مهسا",
  "lastName": "رضایی",
  "province": "12345678-aaaa-bbbb-cccc-dddddddddd01",
  "city": "87654321-bbbb-cccc-dddd-eeeeeeeeee02",
  "provinceName": "اصفهان",
  "cityName": "اصفهان",
  "userType": "INDIVIDUAL",
  "companyName": null,
  "companyNationalId": null,
  "role": null,
  "marketSide": "BUYER",
  "businessCategoryIds": [],
  "description": null,
  "isVerified": true,
  "verificationLevel": "LEVEL_1_LOGGED_IN",
  "createdAt": "2026-03-10T11:00:00.000Z",
  "updatedAt": "2026-03-10T11:00:00.000Z",
  "lastLoginAt": null
}
```

### پاسخ موفق — با Bearer (فقط افزودن `phone`)

همان شیء بالا با یک فیلد اضافه (مقدار نمونه):

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "phone": "09121234567",
  "avatarPath": "/uploads/avatars/sample-avatar.png",
  "avatar": "/uploads/avatars/sample-avatar.png",
  "firstName": "رضا",
  "lastName": "کریمی",
  "province": "f5c962a2-93e4-46d9-92d4-92d092d049e1",
  "city": "a1e2f3d4-c5b6-4789-a012-bcdef0123456",
  "provinceName": "تهران",
  "cityName": "تهران",
  "userType": "COMPANY",
  "companyName": "شرکت بازیافت آریا",
  "companyNationalId": "10101234567",
  "role": "مدیر فروش",
  "marketSide": "SELLER",
  "businessCategoryIds": [
    {
      "id": "f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69",
      "name": "آهن قراضه"
    },
    {
      "id": "b2bbccdd-aaaa-bbbb-cccc-111122223333",
      "name": "پلاستیک"
    }
  ],
  "description": "فعال در خرید و فروش ضایعات صنعتی و انبارداری امن مواد بازیافت.",
  "isVerified": true,
  "verificationLevel": "LEVEL_2_PROFILE_COMPLETED",
  "createdAt": "2025-06-01T08:30:00.000Z",
  "updatedAt": "2026-04-02T14:22:11.000Z",
  "lastLoginAt": "2026-05-01T09:15:00.000Z"
}
```

---

## `GET /api/users/buyers`

دریافت لیست کاربرانی که خریدار هستند (شامل `BUYER` و `BOTH`).

### Headers (اختیاری)

```
Authorization: Bearer <accessToken>
```

### پارامترهای Query

| نام | نوع | الزامی | توضیحات |
| :--- | :--- | :--- | :--- |
| `page` | `number` | خیر | شماره صفحه (پیش‌فرض: 1) |
| `limit` | `number` | خیر | تعداد در هر صفحه (پیش‌فرض: 10) |
| `search` | `string` | خیر | جستجو در نام، نام خانوادگی یا نام شرکت |

### پاسخ موفق — `200 OK`

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "phone": "09121234567",
        "avatarPath": "/uploads/avatars/1713-avatar.jpg",
        "avatar": "/uploads/avatars/1713-avatar.jpg",
        "firstName": "علی",
        "lastName": "صادقی",
        "province": "f5c962a2-93e4-46d9-92d4-92d092d049e1",
        "city": "a1e2f3d4-c5b6-4789-a012-bcdef0123456",
        "provinceName": "تهران",
        "cityName": "تهران",
        "userType": "INDIVIDUAL",
        "companyName": null,
        "marketSide": "BUYER",
        "isVerified": true,
        "createdAt": "2026-04-14T08:00:00.000Z"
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
  },
  "timestamp": "2026-04-28T10:00:00.000Z"
}
```

---

## `GET /api/users/sellers`

دریافت لیست کاربرانی که فروشنده هستند (شامل `SELLER` و `BOTH`).

### Headers (اختیاری)

```
Authorization: Bearer <accessToken>
```

### پارامترهای Query

| نام | نوع | الزامی | توضیحات |
| :--- | :--- | :--- | :--- |
| `page` | `number` | خیر | شماره صفحه (پیش‌فرض: 1) |
| `limit` | `number` | خیر | تعداد در هر صفحه (پیش‌فرض: 10) |
| `search` | `string` | خیر | جستجو در نام، نام خانوادگی یا نام شرکت |

### پاسخ موفق — `200 OK`

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "661f9511-f30c-52e5-b827-557766551111",
        "phone": "09129876543",
        "avatarPath": "/uploads/avatars/seller-avatar.jpg",
        "avatar": "/uploads/avatars/seller-avatar.jpg",
        "firstName": "رضا",
        "lastName": "محمدی",
        "province": "12345678-aaaa-bbbb-cccc-dddddddddd01",
        "city": "87654321-bbbb-cccc-dddd-eeeeeeeeee02",
        "provinceName": "اصفهان",
        "cityName": "اصفهان",
        "userType": "COMPANY",
        "companyName": "شرکت ضایعات ایران",
        "marketSide": "BOTH",
        "isVerified": true,
        "createdAt": "2026-04-15T09:00:00.000Z"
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
  },
  "timestamp": "2026-04-28T10:00:00.000Z"
}
```

---

## نکته امنیتی شماره تلفن

وقتی درخواست بدون توکن ارسال شود یا کاربر لاگین نباشد، در آیتم‌های خروجی مقدار `phone` وجود ندارد:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "avatarPath": "/uploads/avatars/1713-avatar.jpg",
  "firstName": "علی",
  "lastName": "صادقی"
}
```
