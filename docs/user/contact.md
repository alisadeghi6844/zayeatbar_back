# مستندات API تماس با ما (کاربر)

> **Base URL:** `http://localhost:4000/api`
>
> این API عمومی است و نیاز به لاگین ندارد.

---

## Endpoint

- `POST /api/contact`

---

## هدف

ثبت پیام فرم تماس با ما توسط کاربر مهمان یا کاربر لاگین‌نشده.

---

## بدنه درخواست (JSON)

| فیلد | نوع | اجباری | توضیح |
|---|---|---|---|
| `firstName` | `string` | بله | نام |
| `lastName` | `string` | بله | نام خانوادگی |
| `phone` | `string` | بله | شماره تماس (موبایل ایران) |
| `email` | `string` | خیر | ایمیل معتبر |
| `subject` | `string` | بله | موضوع پیام |
| `message` | `string` | بله | متن پیام |

### نمونه درخواست

```http
POST /api/contact
Content-Type: application/json
```

```json
{
  "firstName": "علی",
  "lastName": "محمدی",
  "phone": "09123456789",
  "email": "ali@example.com",
  "subject": "درخواست همکاری",
  "message": "سلام، لطفا جهت همکاری با شرکت ما تماس بگیرید."
}
```

---

## پاسخ موفق — `201 Created`

```json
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
```
