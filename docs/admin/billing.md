# Admin Billing APIs

این سند مخصوص APIهای مدیریتی Billing است و فقط برای نقش‌های `ADMIN` و `SUPER_ADMIN` طراحی شده است.
تمام endpointهای این صفحه زیر مسیر زیر هستند:

- `/api/admin/billing/*`

تمام endpointهای کاربر عادی همچنان جدا هستند:

- `/api/billing/*`

---

## Access Control

- احراز هویت با `Bearer Token` الزامی است.
- مجوز دسترسی: فقط `ADMIN` یا `SUPER_ADMIN` (گارد `AdminOnly`).

---

## 1) Catalog: Subscription Plans

### `GET /api/admin/billing/catalog/subscription-plans`
لیست پلن‌های اشتراک (کاتالوگ قیمت‌گذاری ادمین).

### `POST /api/admin/billing/catalog/subscription-plans`
ساخت پلن جدید اشتراک.

نمونه body:

```json
{
  "code": "SUB_LISTING_30D",
  "name": "Listing 30 Days",
  "type": "LISTING",
  "durationDays": 30,
  "priceAmount": "1500000",
  "isActive": true
}
```

### `PATCH /api/admin/billing/catalog/subscription-plans/:id`
ویرایش پلن اشتراک (نام/مدت/قیمت/فعال بودن).

---

## 2) Catalog: Feature Plans

### `GET /api/admin/billing/catalog/feature-plans`
لیست پلن‌های فیچر.

### `POST /api/admin/billing/catalog/feature-plans`
ساخت پلن فیچر.

نمونه body:

```json
{
  "code": "FT_SMS_100",
  "name": "100 SMS Credits",
  "featureId": "feature-uuid",
  "valueType": "COUNT",
  "grantCount": 100,
  "priceAmount": "250000",
  "isActive": true
}
```

### `PATCH /api/admin/billing/catalog/feature-plans/:id`
ویرایش پلن فیچر (نام/مقدار گرنت/قیمت/فعال بودن).

---

## 3) Discount Codes

### `GET /api/admin/billing/discount-codes`
لیست کدهای تخفیف.

### `POST /api/admin/billing/discount-codes`
ساخت کد تخفیف.

نمونه body:

```json
{
  "code": "SPRING1405",
  "name": "Spring Campaign",
  "type": "PERCENT",
  "value": 15,
  "target": "ALL",
  "maxTotalUses": 1000,
  "maxUsesPerUser": 1,
  "isActive": true
}
```

### `PATCH /api/admin/billing/discount-codes/:id`
ویرایش کد تخفیف.

### `POST /api/admin/billing/discount-codes/assign`
اختصاص کد تخفیف به کاربر مشخص.

نمونه body:

```json
{
  "userId": "user-uuid",
  "code": "SPRING1405",
  "note": "VIP gift"
}
```

---

## 4) User Subscription Management

### `GET /api/admin/billing/users/:userId/subscriptions`
مشاهده تاریخچه اشتراک‌های کاربر.

### `PATCH /api/admin/billing/users/subscriptions/:id`
ویرایش مستقیم رکورد اشتراک کاربر (`startAt`, `endAt`, `isActive`).

### `POST /api/admin/billing/subscriptions`
گرنت مستقیم اشتراک (legacy/manual):

```json
{
  "userId": "user-uuid",
  "type": "LISTING",
  "durationDays": 30
}
```

### `POST /api/admin/billing/subscriptions/from-plan`
گرنت اشتراک از روی پلن مدیریت‌شده:

```json
{
  "userId": "user-uuid",
  "planCode": "SUB_LISTING_30D"
}
```

---

## 5) User Feature Management

### `GET /api/admin/billing/users/:userId/features`
مشاهده فیچرهای تخصیص داده‌شده کاربر.

### `POST /api/admin/billing/features/grant`
گرنت دستی فیچر (legacy/manual).

### `POST /api/admin/billing/features/from-plan`
گرنت فیچر از روی پلن مدیریت‌شده:

```json
{
  "userId": "user-uuid",
  "planCode": "FT_SMS_100"
}
```

---

## 6) User Discount Assignments

### `GET /api/admin/billing/users/:userId/discount-codes`
مشاهده کدهای تخفیف اختصاص داده‌شده به کاربر.

---

## 7) Reward API (All-in-one)

### `POST /api/admin/billing/rewards`
اعطای جایزه ترکیبی به کاربر (هر ترکیبی از اشتراک/فیچر/کد تخفیف).

نمونه body:

```json
{
  "userId": "user-uuid",
  "subscriptionPlanCode": "SUB_LISTING_30D",
  "featurePlanCode": "FT_SMS_100",
  "discountCode": "SPRING1405",
  "note": "campaign reward"
}
```

---

## 8) Payments + Billing Jobs (Admin)

### `POST /api/admin/billing/payments`
ایجاد رکورد پرداخت دستی.

### `POST /api/admin/billing/payments/:id/charge`
اجرای پرداخت pending از طریق gateway.

### `POST /api/admin/billing/jobs/expire`
اجرای job انقضای اشتراک/بنر (برای cron).

---

## 9) رایگان‌سازی سراسری (برای همه کاربران)

این بخش برای فعال‌سازی موقت دسترسی رایگان در بازه زمانی مشخص برای **همه کاربران** است.

### `GET /api/admin/billing/free-access/global`
نمایش لیست بازه‌های رایگان‌سازی سراسری.

### `POST /api/admin/billing/free-access/global`
ساخت بازه جدید رایگان‌سازی.

نمونه body:

```json
{
  "startsAt": "2026-04-21T00:00:00.000Z",
  "endsAt": "2026-04-25T00:00:00.000Z",
  "isActive": true,
  "appliesToSubscriptions": true,
  "appliesToFeatures": true,
  "note": "Nowruz free access campaign"
}
```

### `PATCH /api/admin/billing/free-access/global/:id`
ویرایش/غیرفعال کردن بازه رایگان‌سازی.

---

## رفتار سیستم هنگام فعال بودن بازه رایگان

- خرید اشتراک کاربر (`/api/billing/subscriptions/purchase`) بدون پرداخت انجام می‌شود.
- خرید فیچر کاربر (`/api/billing/features/purchase`) بدون پرداخت انجام می‌شود.
- بررسی دسترسی از طریق `BillingAccessHelper` برای اشتراک/فیچر به صورت سراسری `true` برمی‌گردد.

