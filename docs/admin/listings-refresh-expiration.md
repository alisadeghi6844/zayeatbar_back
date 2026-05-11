# تمدید زمان انقضای آگهی

## Overview

این API به ادمین اجازه می‌دهد تا زمان انقضای یک آگهی تأیید شده را تمدید کند.

**Endpoint:** `PATCH /api/admin/listings/:id/refresh-expiration`

**نوع:** Admin Only (نیاز به احراز هویت ادمین دارد)

---

## پارامترهای Path

| پارامتر | نوع | توضیحات |
|---------|-----|---------|
| `id` | UUID | شناسه آگهی |

---

## پارامترهای Body

| پارامتر | نوع | اجباری | توضیحات |
|---------|-----|--------|---------|
| `days` | number | خیر | تعداد روزهای جدید برای انقضا (پیش‌فرض: مقدار `LISTING_EXPIRES_AFTER_DAYS` از env) |

---

## مثال استفاده

### تمدید با تعداد روز مشخص

```
PATCH /api/admin/listings/uuid-123/refresh-expiration
Content-Type: application/json

{
  "days": 30
}
```

### تمدید با مقدار پیش‌فرض

```
PATCH /api/admin/listings/uuid-123/refresh-expiration
Content-Type: application/json

{}
```

---

## ساختار پاسخ

در صورت موفقیت، آگهی به‌روزرسانی شده برگردانده می‌شود:

```json
{
  "id": "uuid-123",
  "title": "فروش آهن آلات",
  "status": "APPROVED",
  "expiresAt": "2025-05-07T13:10:00.000Z",
  "isActive": true,
  ...
}
```

---

## نکات مهم

1. **فقط آگهی‌های تأیید شده** قابل تمدید هستند
2. آگهی پس از تمدید **فعال (isActive)** می‌شود
3. اگر `days` ارسال نشود، از مقدار `LISTING_EXPIRES_AFTER_DAYS` در env استفاده می‌شود
4. این API فقط برای **ادمین‌ها** قابل دسترسی است
