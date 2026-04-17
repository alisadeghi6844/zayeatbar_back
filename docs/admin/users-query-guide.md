# راهنمای فیلتر، سورت و Pagination کاربران (برای AI)

این راهنما مخصوص endpoint زیر است:

- `GET /api/admin/users`

هدف: این قرارداد را به AI بدهید تا CRUD یا لیست کاربران را دقیقاً مطابق همین ورودی/خروجی اصلاح کند.

---

## قرارداد Query Parameters

### Pagination

- `page` (number, optional, default=`1`, min=`1`)
- `limit` (number, optional, default=`20`, min=`1`, max=`100`)

### Search

- `search` (string, optional)
  - روی این فیلدها جستجو می‌کند:
    - `phone`
    - `firstName`
    - `lastName`
    - `companyName`

### Filters

- `userType` (enum, optional): `INDIVIDUAL | COMPANY`
- `roleType` (enum, optional): `USER | ADMIN | SUPER_ADMIN`
- `isActive` (boolean, optional): `true | false`
- `isBanned` (boolean, optional): `true | false`

### Sorting

- `sortBy` (enum, optional, default=`createdAt`):
  - `createdAt`
  - `lastLoginAt`
- `sortOrder` (enum, optional, default=`DESC`):
  - `ASC`
  - `DESC`

---

## نکات مهم برای AI

- مقدارهای بولی را در query string به صورت رشته بفرست:
  - `isActive=true`
  - `isBanned=false`
- اگر پارامتری ارسال نشود، backend مقدار پیش‌فرض می‌گذارد.
- برای پایداری لیست، همیشه `page` و `limit` را واضح بفرست.
- اگر `sortBy=lastLoginAt` باشد، کاربرانی که `lastLoginAt=null` دارند ممکن است بالا/پایین لیست قرار بگیرند (وابسته به دیتابیس).

---

## نمونه URL کامل

```text
GET /api/admin/users?page=1&limit=20&search=0912&userType=INDIVIDUAL&roleType=USER&isActive=true&isBanned=false&sortBy=createdAt&sortOrder=DESC
```

نمونه دوم:

```text
GET /api/admin/users?page=2&limit=50&sortBy=lastLoginAt&sortOrder=ASC
```

---

## ساختار Response

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "phone": "09935166911",
      "email": "user@example.com",
      "firstName": "علی",
      "lastName": "صادقی",
      "userType": "INDIVIDUAL",
      "companyName": null,
      "companyNationalId": null,
      "role": null,
      "isVerified": true,
      "isActive": true,
      "isBanned": false,
      "systemRole": "USER",
      "province": "تهران",
      "city": "تهران",
      "lastLoginAt": "2026-04-14T07:00:00.000Z",
      "lastLoginIp": "127.0.0.1",
      "createdAt": "2026-04-10T09:00:00.000Z",
      "updatedAt": "2026-04-14T07:00:00.000Z",
      "deletedAt": null
    }
  ],
  "total": 128,
  "page": 1,
  "limit": 20,
  "totalPages": 7
}
```

---

## قرارداد دقیق برای AI (Copy/Paste)

```text
Use GET /api/admin/users with these query params:
- page: number (default 1)
- limit: number (default 20, max 100)
- search: string (phone, firstName, lastName, companyName)
- userType: INDIVIDUAL | COMPANY
- roleType: USER | ADMIN | SUPER_ADMIN
- isActive: true | false
- isBanned: true | false
- sortBy: createdAt | lastLoginAt
- sortOrder: ASC | DESC

Expected response shape:
{
  data: User[],
  total: number,
  page: number,
  limit: number,
  totalPages: number
}
```

