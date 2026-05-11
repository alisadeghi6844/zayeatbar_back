# مستندات API کاتالوگ پلن ها و فیچرها (Billing Catalog)

> **Base URL:** `http://your-domain.com/api`
>
> این سند مخصوص دریافت لیست پلن های قابل نمایش در فرانت است:
> - پلن های اشتراک (Subscription Plans)
> - پلن های فیچر (Feature Plans)

---

## هدف این APIها

- فرانت قبل از خرید، لیست پلن های فعال را از سرور می گیرد.
- فرانت بر اساس `valueType` و `activationMode` مشخص می کند کاربر باید چه ورودی ای بدهد.
- فقط آیتم های فعال (`isActive=true`) برگردانده می شوند.

---

## 1) لیست پلن های اشتراک

### `GET /api/billing/catalog/subscription-plans`

**هدف:** دریافت پلن های اشتراک فعال برای نمایش در صفحه قیمت گذاری.

**وضعیت فعلی کسب و کار:**
- دو نوع اشتراک داریم:
  - `LISTING` (آگهی)
  - `TRADING` (مزایده/مناقصه)

### نمونه پاسخ

```json
{
  "success": true,
  "data": [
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
  "timestamp": "2026-04-21T10:00:00.000Z"
}
```

### راهنمای فرانت

- `type` را مبنای دسته بندی UI قرار دهید (`LISTING` و `TRADING`).
- `durationDays` برای نمایش مدت پلن استفاده شود.
- `priceAmount` مبلغ خام است (واحد خرد). فرانت می تواند جداگانه فرمت نمایشی انجام دهد.
- در خرید نهایی، `type` و `durationDays` را در endpoint خرید اشتراک ارسال کنید.

---

## 2) لیست پلن های فیچر

### `GET /api/billing/catalog/feature-plans`

**هدف:** دریافت پلن های فیچر فعال برای نمایش در صفحه خرید قابلیت ها.

**نمونه فیچرهای فعلی محصول:**
- گذاشتن بنر
- آگهی بولد
- آگهی پین
- نردبان آگهی

> نکته: هر فیچر بسته به نوع (`valueType`) رفتار متفاوتی در فعال بودن دارد.

### نمونه پاسخ

```json
{
  "success": true,
  "data": [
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
  "timestamp": "2026-04-21T10:05:00.000Z"
}
```

---

## قواعد فعال بودن فیچر (خیلی مهم برای فرانت)

- `activationMode = TIME_WINDOW` (معادل `valueType = DURATION`)
  - فیچر در بازه زمانی فعال است.
  - بک اند با `startAt` و `endAt` اعتبار را مدیریت می کند.
  - وقتی بازه تمام شود، دسترسی فیچر غیرفعال می شود.

- `activationMode = USAGE_COUNT` (معادل `valueType = COUNT`)
  - فیچر تا وقتی `remainingCount > 0` باشد فعال است.
  - با هر مصرف، اعتبار کم می شود.
  - وقتی به صفر برسد، دیگر فعال نیست.

- `activationMode = BOOLEAN_FLAG` (معادل `valueType = BOOLEAN`)
  - فیچر به صورت روشن/خاموش فعال است.
  - اگر `true` باشد فعال و اگر `false` باشد غیرفعال است.

---

## نگاشت به خرید (Frontend Flow)

1. فرانت لیست را با `GET /billing/catalog/subscription-plans` و `GET /billing/catalog/feature-plans` می گیرد.
2. کاربر یک پلن را انتخاب می کند.
3. فرانت بسته به نوع انتخاب:
   - اشتراک: `POST /api/billing/subscriptions/purchase`
   - فیچر: `POST /api/billing/features/purchase`
4. بعد از خرید موفق:
   - وضعیت اشتراک از `GET /api/billing/subscriptions/active`
   - وضعیت فیچرها از `GET /api/billing/features`
   بررسی می شود.

---

## فیلدهای کلیدی برای رندر UI

- **Subscription Plan**
  - `code`, `name`, `type`, `durationDays`, `priceAmount`

- **Feature Plan**
  - `code`, `name`, `featureCode`, `featureName`
  - `valueType`, `activationMode`
  - `grantCount`, `grantDurationDays`, `grantValueBoolean`
  - `priceAmount`

---

## نکات اجرایی

- این endpointها فقط آیتم های فعال را برمی گردانند و برای storefront مناسب هستند.
- ترتیب خروجی برای نمایش پایدار تنظیم شده است (ابتدا پلن های اشتراک بر اساس نوع/مدت، فیچرها بر اساس زمان ایجاد).
- اگر ادمین پلنی را غیرفعال کند، خودکار از این لیست حذف می شود.
