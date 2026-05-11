# پروفایل کاربر جاری (Me) — مستندات API

> **Base URL:** `http://your-domain.com/api`
> **Content-Type:** `application/json`

این API اطلاعات کاربر جاری را با استفاده از `accessToken` برمی‌گرداند.

---

## `GET /api/users/me`

### Headers

```
Authorization: Bearer <accessToken>
```

### پاسخ موفق — `200 OK`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "phone": "09935166911",
  "avatarPath": "/uploads/avatars/1713-avatar.jpg",
  "avatar": "/uploads/avatars/1713-avatar.jpg",
  "email": "user@example.com",
  "firstName": "علی",
  "lastName": "صادقی",
  "province": "تهران",
  "city": "تهران",
  "userType": "INDIVIDUAL",
  "companyName": null,
  "companyNationalId": null,
  "role": null,
  "marketSide": "BOTH",
  "businessCategoryIds": ["550e8400-e29b-41d4-a716-446655440000"],
  "description": "خریدار و فروشنده ضایعات فلزی در استان تهران.",
  "isVerified": true,
  "verificationLevel": "LEVEL_2_PROFILE_COMPLETED",
  "isActive": true,
  "isBanned": false,
  "createdAt": "2026-04-14T08:00:00.000Z",
  "updatedAt": "2026-04-14T08:00:00.000Z",
  "billing": {
    "subscriptionCatalog": [
      {
        "code": "SUB_LISTING_30D",
        "name": "اشتراک آگهی 30 روزه",
        "type": "LISTING",
        "durationDays": 30,
        "priceAmount": "1500000"
      },
      {
        "code": "SUB_TRADING_30D",
        "name": "اشتراک مزایده و مناقصه 30 روزه",
        "type": "TRADING",
        "durationDays": 30,
        "priceAmount": "2500000"
      }
    ],
    "featureCatalog": [
      {
        "code": "FT_LISTING_BOLD_7D",
        "name": "بولد آگهی 7 روزه",
        "featureCode": "LISTING_BOLD",
        "featureName": "Listing bold highlight",
        "valueType": "DURATION",
        "activationMode": "TIME_WINDOW",
        "priceAmount": "120000",
        "grantValueBoolean": null,
        "grantCount": null,
        "grantDurationDays": 7
      },
      {
        "code": "FT_LISTING_PIN_5",
        "name": "پین آگهی 5 بار",
        "featureCode": "LISTING_PIN",
        "featureName": "Listing pin",
        "valueType": "COUNT",
        "activationMode": "USAGE_COUNT",
        "priceAmount": "90000",
        "grantValueBoolean": null,
        "grantCount": 5,
        "grantDurationDays": null
      }
    ],
    "activeSubscriptions": [
      {
        "type": "LISTING",
        "startAt": "2026-04-20T10:31:10.000Z",
        "endAt": "2026-05-20T10:31:10.000Z"
      }
    ],
    "activeFeatures": [
      {
        "featureCode": "LISTING_BOLD",
        "featureName": "Listing bold highlight",
        "valueType": "DURATION",
        "listingId": "5c6e1248-3f8f-4d2a-b2d9-fd42e1ffad2f",
        "remainingCount": null,
        "startAt": "2026-04-21T00:00:00.000Z",
        "endAt": "2026-04-28T00:00:00.000Z"
      }
    ]
  }
}
```

### توضیح فیلد `billing` برای فرانت

- `subscriptionCatalog`: پلن های اشتراک فعال قابل خرید (مثل `LISTING` و `TRADING`)
- `featureCatalog`: پلن های فیچر فعال قابل خرید
- `activeSubscriptions`: اشتراک های فعال و منقضی نشده همین کاربر
- `activeFeatures`: فیچرهای فعال همین کاربر بر اساس مدل فعال سازی:
  - `BOOLEAN_FLAG`: فقط وقتی مقدار بولین روشن باشد
  - `USAGE_COUNT`: فقط وقتی `remainingCount > 0`
  - `TIME_WINDOW`: فقط وقتی زمان فعلی داخل بازه `startAt..endAt` باشد

---

## `PATCH /api/users/me`

ویرایش اطلاعات اولیه پروفایل کاربر جاری.

### Headers

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

### Body (همه فیلدها اختیاری)

```json
{
  "firstName": "علی",
  "lastName": "محمدی",
  "email": "user@example.com",
  "province": "8d2a8a40-f216-d674-6a06-4b1ee6d7881a",
  "city": "e246c00b-f167-8e1a-3937-04d618dbae30",
  "userType": "COMPANY",
  "companyName": "شرکت نمونه",
  "companyNationalId": "14001234567",
  "role": "مدیر",
  "marketSide": "BOTH",
  "businessCategoryIds": ["550e8400-e29b-41d4-a716-446655440000"],
  "description": "فعال در حوزه بازیافت کاغذ و کارتن (اختیاری؛ می‌توان حذف یا خالی کرد)"
}
```

### فیلد `businessCategoryIds`

آرایه‌ای از UUID های دسته‌بندی‌های **والد (سطح اول)** کسب‌وکار کاربر.

- این فیلد **اختیاری** است اگر `marketSide` برابر `BUYER` باشد.
- این فیلد **اجباری** است اگر `marketSide` برابر `SELLER` یا `BOTH` باشد.
- اگر کاربر قبلاً این فیلد را داشته باشد، نیاز به ارسال مجدد نیست.
- در صورت ارسال، حداقل باید یک UUID معتبر داشته باشد.
- **مهم**: فقط UUID های دسته‌بندی‌های والد (سطح اول، بدون والد) معتبر هستند. ارسال زیرشاخه‌ها باعث خطای `400` می‌شود.

### مقادیر مجاز فیلدهای Enum در ویرایش پروفایل

- `userType`: یکی از مقادیر زیر
  - `INDIVIDUAL`
  - `COMPANY`
- `marketSide`: یکی از مقادیر زیر
  - `BUYER`
  - `SELLER`
  - `BOTH`

### فیلد `description` (معرفی / توضیح پروفایل)

- **کاملاً اختیاری** است؛ می‌توان اصلاً ارسال نکرد.
- برای ارتقای خودکار از **`LEVEL_1_LOGGED_IN`** به **`LEVEL_2_PROFILE_COMPLETED`** نقشی ندارد (شرط نشده است).
- حداکثر **۲۰۰۰ کاراکتر**؛ پاک کردن: ارسال `null` یا رشته خالی بعد از trim.

### نکته مهم درباره سطح احراز هویت

- فیلد `verificationLevel` **قابل ویرایش نیست** و در Body این endpoint نباید ارسال شود.
- این فیلد فقط در پاسخ `GET /api/users/me` برگردانده می‌شود.

### قوانین مهم

- همه فیلدها اختیاری هستند؛ فقط همان فیلدهایی که ارسال شوند تغییر می‌کنند.
- اگر `userType` غیر از `COMPANY` باشد، فیلدهای `companyName`، `companyNationalId` و `role` پاک می‌شوند.
- اگر `email` ارسال شود و قبلا برای کاربر دیگری ثبت شده باشد، خطای `409` برمی‌گردد.

### پاسخ موفق — `200 OK`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "phone": "09935166911",
  "avatarPath": "/uploads/avatars/1713-avatar.jpg",
  "avatar": "/uploads/avatars/1713-avatar.jpg",
  "email": "user@example.com",
  "firstName": "علی",
  "lastName": "محمدی",
  "province": "8d2a8a40-f216-d674-6a06-4b1ee6d7881a",
  "city": "e246c00b-f167-8e1a-3937-04d618dbae30",
  "userType": "COMPANY",
  "companyName": "شرکت نمونه",
  "companyNationalId": "14001234567",
  "role": "مدیر",
  "marketSide": "BOTH",
  "businessCategoryIds": ["550e8400-e29b-41d4-a716-446655440000"],
  "description": "خریدار و فروشنده ضایعات فلزی در استان تهران.",
  "isVerified": true,
  "isActive": true,
  "isBanned": false,
  "createdAt": "2026-04-14T08:00:00.000Z",
  "updatedAt": "2026-04-25T11:30:00.000Z"
}
```

### پاسخ‌های خطا

| کد | دلیل |
|---:|------|
| 400 | بدنه نامعتبر (فرمت یا نوع فیلد اشتباه، یا `businessCategoryIds` اجباری نباشد) |
| 401 | توکن موجود نیست / نامعتبر است |
| 404 | کاربر پیدا نشد |
| 409 | ایمیل تکراری است |

---

## `PATCH /api/users/me/avatar`

آپلود یا تغییر آواتار کاربر جاری.

### Headers

```
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

### Form Data

| فیلد | نوع | اجباری | توضیح |
|---|---|---|---|
| `avatar` | file | بله | فایل آواتار (حداکثر 1MB) |

### پاسخ موفق — `200 OK`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "phone": "09935166911",
  "avatarPath": "/uploads/avatars/1713-avatar.jpg",
  "email": "user@example.com",
  "firstName": "علی",
  "lastName": "صادقی",
  "province": "تهران",
  "city": "تهران",
  "userType": "INDIVIDUAL",
  "companyName": null,
  "companyNationalId": null,
  "role": null,
  "isVerified": true,
  "isActive": true,
  "isBanned": false,
  "createdAt": "2026-04-14T08:00:00.000Z",
  "updatedAt": "2026-04-14T08:00:00.000Z"
}
```

### نکات

- **فیلدهای حساس برگردانده نمی‌شوند** (مثل `password`).
- اگر توکن معتبر نباشد یا ارسال نشود، `401` برمی‌گردد.

### پاسخ‌های خطا

| کد | دلیل |
|---:|------|
| 401 | توکن موجود نیست / نامعتبر است |
| 400 | فایل آواتار ارسال نشده |

