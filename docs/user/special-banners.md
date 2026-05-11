# بنر ویژه (کاربر) — مستندات API

> **Base URL:** `http://your-domain.com/api`  
> **Authorization:** برای اندپوینت‌های کاربری باید هدر `Authorization: Bearer <accessToken>` ارسال شود.

---

## فهرست اندپوینت‌ها

| روش | آدرس | توضیح |
|-----|------|-------|
| `POST` | `/api/special-banners` | ثبت درخواست بنر ویژه (نیاز به لاگین، `multipart/form-data`) |
| `GET` | `/api/special-banners/my` | لیست درخواست‌های من + وضعیت تایید/رد |

---

## 1) `POST /api/special-banners` — ثبت درخواست بنر ویژه

**دسترسی:** کاربر لاگین‌شده  
**Content-Type:** `multipart/form-data`  
**فیلدهای فرم:**

| فیلد | نوع | اجباری | توضیح |
|------|-----|--------|-------|
| `title` | string | بله | عنوان بنر |
| `description` | string | بله | توضیحات بنر |
| `image` | file | بله | تصویر بنر (فقط image/*، حداکثر ۱MB) |

### نمونه درخواست

```http
POST /api/special-banners
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

### نمونه پاسخ

```json
{
  "id": "9b2f2d0c-0f40-4f90-8e94-9f7f3dbf4b82",
  "userId": "0bdf55b2-2ad9-4fd4-9c7a-3b1b8ef21c2a",
  "title": "بنر ویژه فروش",
  "description": "توضیحات بنر ویژه...",
  "status": "PENDING",
  "rejectReason": null,
  "startAt": null,
  "endAt": null,
  "isActive": false,
  "image": {
    "id": "b7f8bca1-0f2b-42a3-9d4d-1c6a6b3c2d11",
    "publicPath": "/uploads/special-banners/1710000000000-...jpg"
  },
  "createdAt": "2026-05-02T10:00:00.000Z",
  "updatedAt": "2026-05-02T10:00:00.000Z"
}
```

---

## 2) `GET /api/special-banners/my` — لیست درخواست‌های من

**دسترسی:** کاربر لاگین‌شده

### نمونه درخواست

```http
GET /api/special-banners/my
Authorization: Bearer <accessToken>
```

### نمونه پاسخ

```json
[
  {
    "id": "9b2f2d0c-0f40-4f90-8e94-9f7f3dbf4b82",
    "title": "بنر ویژه فروش",
    "status": "REJECTED",
    "rejectReason": "کیفیت تصویر مناسب نیست",
    "startAt": null,
    "endAt": null,
    "isActive": false,
    "image": { "id": "b7f8bca1-0f2b-42a3-9d4d-1c6a6b3c2d11", "publicPath": "/uploads/special-banners/..." }
  }
]
```

