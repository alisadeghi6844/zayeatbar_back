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

