# مستندات API تماس با ما (ادمین)

> **Base URL:** `http://localhost:4000/api`
>
> این API فقط برای ادمین است و نیاز به هدر زیر دارد:
> `Authorization: Bearer <adminAccessToken>`

---

## Endpoint

- `GET /api/admin/contact`

---

## هدف

دریافت لیست پیام‌های فرم تماس با ما برای پنل ادمین.

---

## Query Params (اختیاری)

| پارامتر | نوع | پیش‌فرض | توضیح |
|---|---|---|---|
| `page` | `number` | `1` | شماره صفحه |
| `limit` | `number` | `20` | تعداد آیتم در صفحه (حداکثر `100`) |

### نمونه درخواست

```http
GET /api/admin/contact?page=1&limit=20
Authorization: Bearer <adminAccessToken>
```

---

## پاسخ موفق — `200 OK`

```json
{
  "data": [
    {
      "id": "9ad97f41-2360-45d0-91af-1e1808af96f8",
      "firstName": "علی",
      "lastName": "محمدی",
      "phone": "09123456789",
      "email": "ali@example.com",
      "subject": "درخواست همکاری",
      "message": "سلام، لطفا جهت همکاری با شرکت ما تماس بگیرید.",
      "createdAt": "2026-04-29T10:30:00.000Z",
      "updatedAt": "2026-04-29T10:30:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```
