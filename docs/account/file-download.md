# دانلود فایل از مسیر ذخیره‌شده

> **Base URL:** `http://your-domain.com/api`

این API یک مسیر فایل (که از APIهای دیگر مثل `imagePath` یا `avatarPath` می‌گیری) دریافت می‌کند و فایل را برای دانلود برمی‌گرداند.

---

## `GET /api/account/files/download`

### Query Params

| نام | نوع | اجباری | توضیح |
|---|---|---|---|
| `path` | string | بله | مسیر فایل مثل `/uploads/avatars/abc.jpg` |

### نمونه درخواست

```http
GET /api/account/files/download?path=/uploads/categories/1713-file.jpg
```

### پاسخ موفق

- کد: `200`
- بدنه: فایل باینری
- هدر مهم:
  - `Content-Disposition: attachment; filename="..."`

### خطاها

| کد | دلیل |
|---:|---|
| 400 | `path` ارسال نشده |
| 400 | مسیر خارج از `/uploads` است |
| 400 | فایل پیدا نشد |

---

## نکته برای فرانت

اگر در response یک API مثلا این را داشتی:

```json
{
  "imagePath": "/uploads/categories/1713-file.jpg"
}
```

می‌توانی برای دانلود استفاده کنی:

```text
GET {baseUrl}/api/account/files/download?path=/uploads/categories/1713-file.jpg
```
