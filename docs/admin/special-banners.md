# بنر ویژه (ادمین) — مستندات API

> **Base URL:** `http://your-domain.com/api`  
> همه اندپوینت‌های این فایل نیاز به هدر `Authorization: Bearer <adminAccessToken>` دارند.

---

## نکات و قوانین

- هر بنر بعد از **تایید**، به مدت **۱۰ روز** فعال می‌شود.
- همزمان حداکثر **۴ بنر فعال** برای صفحه اصلی نمایش داده می‌شود. اگر ۴ بنر فعال موجود باشد، تایید/فعالسازی بنر جدید خطای `403` می‌دهد.

---

## فهرست اندپوینت‌ها

| روش | آدرس | توضیح |
|-----|------|-------|
| `GET` | `/api/admin/special-banners` | لیست بنرها (فیلتر + صفحه‌بندی) |
| `GET` | `/api/admin/special-banners/:id` | مشاهده جزئیات |
| `PATCH` | `/api/admin/special-banners/:id` | ویرایش عنوان/توضیحات |
| `PATCH` | `/api/admin/special-banners/:id/approve` | تایید و فعال‌سازی (۱۰ روز) |
| `PATCH` | `/api/admin/special-banners/:id/reject` | رد کردن با دلیل |
| `PATCH` | `/api/admin/special-banners/:id/expiration` | ویرایش تاریخ انقضا (در محدوده ۱۰ روز از startAt) |
| `POST` | `/api/admin/special-banners/:id/reactivate` | فعال‌سازی مجدد بعد از انقضا (startAt=now، ۱۰ روز) |

---

## 1) `GET /api/admin/special-banners`

### Query Params (اختیاری)

| پارامتر | نوع | توضیح |
|---------|-----|-------|
| `page` | number | شماره صفحه (پیش‌فرض: `1`) |
| `limit` | number | تعداد آیتم در صفحه (پیش‌فرض: `20`) |
| `status` | `PENDING \| APPROVED \| REJECTED` | فیلتر وضعیت |
| `isActive` | boolean | فیلتر فعال بودن |

### نمونه درخواست

```http
GET /api/admin/special-banners?page=1&limit=20&status=PENDING
Authorization: Bearer <adminAccessToken>
```

---

## 2) `PATCH /api/admin/special-banners/:id/approve`

بنر را تایید می‌کند و **از همین لحظه** به مدت **۱۰ روز** فعال می‌شود.

```http
PATCH /api/admin/special-banners/<id>/approve
Authorization: Bearer <adminAccessToken>
Content-Type: application/json
```

---

## 3) `PATCH /api/admin/special-banners/:id/reject`

### Body

```json
{ "reason": "دلیل رد" }
```

---

## 4) `PATCH /api/admin/special-banners/:id/expiration`

تاریخ `endAt` را ویرایش می‌کند (نباید بیشتر از `startAt + 10 days` شود).

### Body

```json
{ "endAt": "2026-05-20T10:00:00.000Z" }
```

---

## 5) `POST /api/admin/special-banners/:id/reactivate`

بعد از انقضا/غیرفعال شدن، دوباره فعال می‌کند: `startAt=now` و `endAt=now+10d`.

