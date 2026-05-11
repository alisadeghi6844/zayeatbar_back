# مستندات API اشتراک و پلن کاربر (Billing)

> **Base URL:** `http://your-domain.com/api`  
> این سند فقط شامل APIهای **کاربر عادی** برای **اشتراک، ویژگی (پلن/قابلیت)، پرداخت و بنر** است.
> APIهای ادمین عمدا در این سند نیستند و در `docs/admin/billing.md` مستند شده‌اند.

---

## چرا این APIها وجود دارند؟

- **اشتراک (Subscription):** برای باز کردن دسترسی زمانی کاربر به سرویس‌های اصلی مثل `LISTING` و `TRADING`.
- **ویژگی (Feature / Plan Capability):** برای خرید قابلیت مستقل از اشتراک (مثل اعتبار شمارشی یا ویژگی مدت‌دار).
- **پرداخت (Payment):** برای مشاهده سوابق تراکنش‌های مرتبط با خرید اشتراک/ویژگی/بنر.
- **بنر (Banner):** برای ایجاد کمپین تبلیغاتی توسط کاربر و همچنین نمایش بنرهای فعال عمومی.

---

## فرمت استاندارد پاسخ‌ها

### پاسخ موفق (پیش‌فرض پروژه)

```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-04-20T10:30:00.000Z"
}
```

### پاسخ خطا (Global Exception Filter)

```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "2026-04-20T10:30:00.000Z",
  "path": "/api/billing/subscriptions/purchase",
  "method": "POST",
  "message": "Payment was not successful",
  "errors": []
}
```

---

## احراز هویت

- برای همه APIهای کاربری Billing (به‌جز `GET /billing/banners/active`) هدر زیر لازم است:

```http
Authorization: Bearer <accessToken>
```

### محدوده دسترسی این سند

- فقط endpointهایی با پیشوند `/api/billing/*` در این سند مجاز هستند.
- endpointهای مدیریتی با پیشوند `/api/admin/billing/*` متعلق به مستند ادمین هستند و اینجا تکرار نمی‌شوند.

---

## 1) اشتراک کاربر (Subscriptions)

### 1.1) `GET /api/billing/subscriptions/active`

**هدف:** نمایش اشتراک‌های فعال و منقضی‌نشده کاربر لاگین‌شده.

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": [
    {
      "id": "0b9f7e77-5d26-4a53-84f9-52d5db545761",
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "type": "LISTING",
      "startAt": "2026-04-18T10:00:00.000Z",
      "endAt": "2026-05-18T10:00:00.000Z",
      "isActive": true
    }
  ],
  "timestamp": "2026-04-20T10:30:00.000Z"
}
```

---

### 1.2) `GET /api/billing/subscriptions`

**هدف:** تاریخچه اشتراک‌های کاربر (حداکثر 100 رکورد، مرتب بر اساس جدیدترین).

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": [
    {
      "id": "0b9f7e77-5d26-4a53-84f9-52d5db545761",
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "type": "LISTING",
      "startAt": "2026-04-18T10:00:00.000Z",
      "endAt": "2026-05-18T10:00:00.000Z",
      "isActive": true
    },
    {
      "id": "c6f7d2e0-64a8-4440-bcb6-645f4c72d3bb",
      "createdAt": "2026-03-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "type": "LISTING",
      "startAt": "2026-03-18T10:00:00.000Z",
      "endAt": "2026-04-17T10:00:00.000Z",
      "isActive": false
    }
  ],
  "timestamp": "2026-04-20T10:30:00.000Z"
}
```

---

### 1.3) `POST /api/billing/subscriptions/purchase`

**هدف:** خرید اشتراک (اول پرداخت ثبت/پردازش می‌شود، بعد اشتراک فعال می‌شود).

#### Body

```json
{
  "type": "LISTING",
  "durationDays": 30,
  "amount": "99000"
}
```

#### قوانین ورودی

- `type`: یکی از `LISTING` یا `TRADING`
- `durationDays`: عدد صحیح بین `1` تا `3650`
- `amount`: رشته عددی صحیح غیرمنفی (واحد خرد)

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": {
    "id": "7605f03f-3299-41b7-8f67-2f2f95b095ff",
    "createdAt": "2026-04-20T10:31:10.000Z",
    "updatedAt": "2026-04-20T10:31:10.000Z",
    "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
    "type": "LISTING",
    "startAt": "2026-04-20T10:31:10.000Z",
    "endAt": "2026-05-20T10:31:10.000Z",
    "isActive": true
  },
  "timestamp": "2026-04-20T10:31:10.000Z"
}
```

#### خطاهای رایج

- `400`: پرداخت موفق نبوده (`Payment was not successful`) یا اعتبارسنجی ورودی
- `401`: نبودن/نامعتبر بودن توکن

---

## 2) پلن/ویژگی کاربر (Features)

### 2.1) `GET /api/billing/features`

**هدف:** نمایش تمام گرنت‌های ویژگی کاربر (به‌همراه اطلاعات `feature`).

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": [
    {
      "id": "f74f76c6-e48e-4015-9ec3-45aa17d58505",
      "createdAt": "2026-04-20T09:00:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "featureId": "e5fd7e44-07d8-4dd4-9f17-1f10dfe57d95",
      "listingId": null,
      "valueBoolean": null,
      "remainingCount": 120,
      "startAt": null,
      "endAt": null,
      "feature": {
        "id": "e5fd7e44-07d8-4dd4-9f17-1f10dfe57d95",
        "createdAt": "2026-04-01T00:00:00.000Z",
        "updatedAt": "2026-04-01T00:00:00.000Z",
        "code": "SMS",
        "name": "SMS credits",
        "valueType": "COUNT"
      }
    }
  ],
  "timestamp": "2026-04-20T10:32:00.000Z"
}
```

---

### 2.2) `POST /api/billing/features/purchase`

**هدف:** خرید یک ویژگی (مستقل از اشتراک).  
ابتدا پرداخت ثبت/پردازش می‌شود و سپس گرنت ویژگی برای کاربر ذخیره می‌شود.

#### Body نمونه (COUNT)

```json
{
  "featureCode": "SMS",
  "amount": "5000",
  "count": 100
}
```

#### Body نمونه (DURATION)

```json
{
  "featureCode": "LISTING_BOLD",
  "listingId": "5c6e1248-3f8f-4d2a-b2d9-fd42e1ffad2f",
  "amount": "12000",
  "durationDays": 7
}
```

#### Body نمونه (BOOLEAN)

```json
{
  "featureCode": "SOME_BOOLEAN_FEATURE",
  "amount": "1000",
  "valueBoolean": true
}
```

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": {
    "id": "f74f76c6-e48e-4015-9ec3-45aa17d58505",
    "createdAt": "2026-04-20T10:33:00.000Z",
    "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
    "featureId": "e5fd7e44-07d8-4dd4-9f17-1f10dfe57d95",
    "listingId": null,
    "valueBoolean": null,
    "remainingCount": 100,
    "startAt": null,
    "endAt": null
  },
  "timestamp": "2026-04-20T10:33:00.000Z"
}
```

#### خطاهای رایج

- `400`:
  - `Payment was not successful`
  - نبود فیلد لازم مثل `count` برای `COUNT`
  - نبود `durationDays` برای `DURATION`
- `403`: `listingId` برای کاربر نیست
- `404`: `featureCode` نامعتبر (`Unknown feature: ...`)

---

### 2.3) `POST /api/billing/features/:code/consume`

**هدف:** مصرف اعتبار ویژگی‌های `COUNT` (مثلاً کم کردن اعتبار SMS).

#### Body

```json
{
  "listingId": "5c6e1248-3f8f-4d2a-b2d9-fd42e1ffad2f",
  "amount": 1
}
```

> `amount` اختیاری است (پیش‌فرض `1`).

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": {
    "id": "f74f76c6-e48e-4015-9ec3-45aa17d58505",
    "createdAt": "2026-04-20T10:33:00.000Z",
    "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
    "featureId": "e5fd7e44-07d8-4dd4-9f17-1f10dfe57d95",
    "listingId": "5c6e1248-3f8f-4d2a-b2d9-fd42e1ffad2f",
    "valueBoolean": null,
    "remainingCount": 99,
    "startAt": null,
    "endAt": null
  },
  "timestamp": "2026-04-20T10:34:00.000Z"
}
```

#### خطاهای رایج

- `400`:
  - `amount must be >= 1`
  - `consumeFeature applies only to COUNT features`
  - `No consumable feature credits found`
- `404`: `featureCode` نامعتبر

---

## 3) پرداخت‌های کاربر (Payments)

### 3.1) `GET /api/billing/payments`

**هدف:** نمایش آخرین پرداخت‌های کاربر (مرتب از جدیدترین، پیش‌فرض حداکثر 50).

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": [
    {
      "id": "d438f2d6-ef19-4bc4-bd66-249eb7dd6698",
      "createdAt": "2026-04-20T10:33:00.000Z",
      "updatedAt": "2026-04-20T10:33:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "amount": "5000",
      "type": "FEATURE",
      "status": "SUCCESS",
      "refId": "pay_4a2464de-bf0c-4415-b127-a86d5e51dd7d"
    },
    {
      "id": "f18b81d8-f8da-4f2d-a502-dd5d8a95f614",
      "createdAt": "2026-04-20T10:31:10.000Z",
      "updatedAt": "2026-04-20T10:31:10.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "amount": "99000",
      "type": "SUBSCRIPTION",
      "status": "SUCCESS",
      "refId": "pay_9b362f82-85d3-4f00-82cc-665a686ec1cf"
    }
  ],
  "timestamp": "2026-04-20T10:35:00.000Z"
}
```

---

## 4) بنر کاربر (Banners)

### 4.1) `GET /api/billing/banners/active?position=HOME_TOP`

**هدف:** دریافت بنرهای فعال عمومی در یک اسلات مشخص (این endpoint عمومی است و توکن لازم ندارد).

#### پارامتر Query

- `position`: یکی از `HOME_TOP`, `CATEGORY`, `SIDEBAR`

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": [
    {
      "id": "a53f96cf-bf6f-43f4-b57f-783973762404",
      "createdAt": "2026-04-18T08:00:00.000Z",
      "updatedAt": "2026-04-18T08:00:00.000Z",
      "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
      "image": "https://cdn.example.com/banner1.jpg",
      "link": "https://example.com/campaign/spring",
      "position": "HOME_TOP",
      "startAt": "2026-04-18T08:00:00.000Z",
      "endAt": "2026-05-01T08:00:00.000Z",
      "isActive": true
    }
  ],
  "timestamp": "2026-04-20T10:36:00.000Z"
}
```

---

### 4.2) `POST /api/billing/banners`

**هدف:** ساخت کمپین بنر برای کاربر لاگین‌شده.

#### Body

```json
{
  "image": "https://cdn.example.com/banner1.jpg",
  "link": "https://example.com/campaign/spring",
  "position": "HOME_TOP",
  "startAt": "2026-04-25T00:00:00.000Z",
  "endAt": "2026-05-01T00:00:00.000Z"
}
```

#### نمونه پاسخ کامل

```json
{
  "success": true,
  "data": {
    "id": "cb8e1d17-e8f1-4fc1-afca-a23e4fd264db",
    "createdAt": "2026-04-20T10:37:00.000Z",
    "updatedAt": "2026-04-20T10:37:00.000Z",
    "userId": "8c2ad80d-b64c-4d2e-8e9f-5c3df87c5af2",
    "image": "https://cdn.example.com/banner1.jpg",
    "link": "https://example.com/campaign/spring",
    "position": "HOME_TOP",
    "startAt": "2026-04-25T00:00:00.000Z",
    "endAt": "2026-05-01T00:00:00.000Z",
    "isActive": true
  },
  "timestamp": "2026-04-20T10:37:00.000Z"
}
```

#### خطای رایج

- `400`: `startAt must be before endAt`

---

## Enumهای مهم در پاسخ/درخواست

- `SubscriptionType`: `LISTING`, `TRADING`
- `FeatureValueType`: `BOOLEAN`, `COUNT`, `DURATION`
- `PaymentType`: `SUBSCRIPTION`, `FEATURE`, `BANNER`
- `PaymentStatus`: `SUCCESS`, `FAILED`, `PENDING`
- `BannerPosition`: `HOME_TOP`, `CATEGORY`, `SIDEBAR`

---

## جمع‌بندی جریان کسب‌وکار

1. کاربر اشتراک یا ویژگی می‌خرد (`purchase`)
2. سیستم یک پرداخت (`payments`) ثبت می‌کند
3. در صورت موفقیت پرداخت:
   - برای اشتراک: رکورد اشتراک فعال ایجاد/جایگزین می‌شود
   - برای ویژگی: گرنت ویژگی (COUNT/BOOLEAN/DURATION) ایجاد می‌شود
4. کاربر وضعیت دسترسی خود را از `GET`های اشتراک/ویژگی/پرداخت مشاهده می‌کند.
