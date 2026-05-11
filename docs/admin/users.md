# مدیریت کاربران (سوپر ادمین) — مستندات API

> **Base URL:** `http://your-domain.com/api`  
> **دسترسی:** فقط کاربر با نقش **`SUPER_ADMIN`** (توکن باید در JWT مقدار `systemRole: "SUPER_ADMIN"` داشته باشد).  
> ادمین معمولی (`ADMIN`) به این اندپوینت‌ها دسترسی **ندارد** (`403 Forbidden`).  
> گارد روی **کل کنترلر** `admin/users` اعمال شده تا هیچ مسیری بدون سوپر ادمین در دسترس نباشد.

همهٔ درخواست‌ها:

```http
Authorization: Bearer <superAdminAccessToken>
```

---

## فهرست اندپوینت‌ها

| روش      | آدرس                              | توضیح                                              |
| -------- | --------------------------------- | -------------------------------------------------- |
| `GET`    | `/api/admin/users`                | لیست کاربران با فیلتر و صفحه‌بندی                  |
| `POST`   | `/api/admin/users`                | ساخت کاربر جدید (بدون رمز عبور)                    |
| `GET`    | `/api/admin/users/:id`            | جزئیات یک کاربر                                    |
| `PATCH`  | `/api/admin/users/:id`            | ویرایش فیلدهای مجاز کاربر + آپلود آواتار (اختیاری) |
| `DELETE` | `/api/admin/users/:id`            | حذف نرم (soft delete)                              |
| `PATCH`  | `/api/admin/users/:id/ban`        | بن کردن (`isBanned: true`)                         |
| `PATCH`  | `/api/admin/users/:id/unban`      | رفع بن                                             |
| `PATCH`  | `/api/admin/users/:id/activate`   | فعال‌سازی حساب (`isActive: true`)                  |
| `PATCH`  | `/api/admin/users/:id/deactivate` | غیرفعال‌سازی حساب (`isActive: false`)              |
| `PATCH`  | `/api/admin/users/:id/role`       | تغییر نقش سیستمی (`systemRole`)                    |

---

## ۱) `GET /api/admin/users`

لیست همهٔ کاربران (شامل حذف‌شده‌ها با `deletedAt` در صورت نیاز به نمایش در دیتا — کوئری با `withDeleted`).

### Query (اختیاری)

| پارامتر         | نوع                                | توضیح                                                                                          |
| --------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `page`          | number                             | پیش‌فرض `1`                                                                                    |
| `limit`         | number                             | پیش‌فرض `20`، حداکثر `100`                                                                     |
| `search`        | string                             | جستجوی متنی روی **نام**، **نام خانوادگی**، **نام شرکت** (`ILIKE`؛ **شماره موبایل نه**)         |
| `nameOrCompany` | string                             | همان محور نام/شرکت با پشتیبانی از **نام+نام خانوادگی** یکجا (`CONCAT_WS`)؛ **شماره موبایل نه** |
| `phone`         | string                             | **فقط شماره موبایل**: `ILIKE` + اگر ورودی موبایل ایرانی معتبر باشد، تطبیق دقیق با **`+989…`**  |
| `userType`      | `INDIVIDUAL` \| `COMPANY`          | **نوع کاربر** (فیلتر دقیق)                                                                     |
| `roleType`      | `USER` \| `ADMIN` \| `SUPER_ADMIN` | **نقش سیستمی** (فیلتر دقیق)                                                                    |
| `isActive`      | `true` \| `false`                  | **وضعیت فعال بودن** (`true` / `false` یا `1` / `0`)                                            |
| `isBanned`      | `true` \| `false`                  | **وضعیت بن** (`true` / `false` یا `1` / `0`)                                                   |
| `sortBy`        | `createdAt` \| `lastLoginAt`       | مرتب‌سازی                                                                                      |
| `sortOrder`     | `ASC` \| `DESC`                    | جهت مرتب‌سازی                                                                                  |

چند فیلتر با هم = همه با **`AND`** اعمال می‌شوند.

### نمونه‌ها (هر فیلد جدا)

**صفحه‌بندی + چند فیلتر:**

```http
GET /api/admin/users?page=1&limit=20&roleType=USER&isActive=true&isBanned=false
Authorization: Bearer <superAdminAccessToken>
```

**نوع کاربر (حقیقی / حقوقی):**

```http
GET /api/admin/users?userType=INDIVIDUAL
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?userType=COMPANY
Authorization: Bearer <superAdminAccessToken>
```

**نقش سیستمی:**

```http
GET /api/admin/users?roleType=USER
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?roleType=ADMIN
Authorization: Bearer <superAdminAccessToken>
```

**فقط کاربران فعال / غیرفعال:**

```http
GET /api/admin/users?isActive=true
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?isActive=false
Authorization: Bearer <superAdminAccessToken>
```

**فقط بن‌شده / بن‌نشده:**

```http
GET /api/admin/users?isBanned=true
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?isBanned=false
Authorization: Bearer <superAdminAccessToken>
```

**شماره موبایل (فیلد جدا `phone`):**

```http
GET /api/admin/users?phone=09123456789
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?phone=%2B989123456789
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?phone=9935
Authorization: Bearer <superAdminAccessToken>
```

**نام / شرکت (`nameOrCompany` — بدون موبایل):**

```http
GET /api/admin/users?nameOrCompany=محمدی&page=1&limit=20
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?nameOrCompany=علی%20رضایی
Authorization: Bearer <superAdminAccessToken>
```

```http
GET /api/admin/users?nameOrCompany=زعفران&userType=COMPANY
Authorization: Bearer <superAdminAccessToken>
```

**`search` (متن آزاد روی نام/نام خانوادگی/شرکت — بدون موبایل):**

```http
GET /api/admin/users?search=فولاد
Authorization: Bearer <superAdminAccessToken>
```

---

## ۲) `POST /api/admin/users`

ساخت حساب کاربری جدید توسط سوپر ادمین (بدون OTP). شماره موبایل مثل بقیهٔ سیستم نرمال می‌شود و به صورت **`+989…`** ذخیره می‌شود.

- **Content-Type:** `application/json`
- پاسخ موفق: **`201 Created`** — بدنه همان شکل جزئیات کاربر (مثل `GET …/:id`)، **بدون** فیلد رمز.

### Body (JSON)

| فیلد                    | الزامی                 | توضیح                                                     |
| ----------------------- | ---------------------- | --------------------------------------------------------- |
| `phone`                 | بله                    | موبایل ایرانی (`09…`، `9…` یا `+989…`)                    |
| `userType`              | بله                    | `INDIVIDUAL` \| `COMPANY`                                 |
| `companyName`           | اگر `userType=COMPANY` | نام شرکت                                                  |
| `firstName`, `lastName` | خیر                    |                                                           |
| `email`                 | خیر                    | یکتا در صورت ارسال                                        |
| `companyNationalId`     | خیر                    |                                                           |
| `role`                  | خیر                    | عنوان شغلی                                                |
| `province`, `city`      | خیر                    | UUID (مطابق بقیهٔ ادمین)                                  |
| `marketSide`            | خیر                    | در صورت استفاده در پروژه                                  |
| `systemRole`            | خیر                    | پیش‌فرض `USER`؛ می‌توان `ADMIN` یا `SUPER_ADMIN` هم گذاشت |

پس از ایجاد، کاربر **`isVerified: true`** و **`isActive: true`** و **`isBanned: false`** است (مگر بعداً با اندپوینت‌های دیگر عوض شود).

### نمونه

```http
POST /api/admin/users
Authorization: Bearer <superAdminAccessToken>
Content-Type: application/json

{
  "phone": "09123456789",
  "userType": "INDIVIDUAL",
  "firstName": "علی",
  "lastName": "محمدی",
  "systemRole": "USER"
}
```

### خطاهای رایج این اندپوینت

| وضعیت | معنی                  |
| ----- | --------------------- |
| `400` | شماره موبایل نامعتبر  |
| `409` | شماره یا ایمیل تکراری |

---

## ۳) `GET /api/admin/users/:id`

جزئیات یک کاربر (شامل فایل آواتار در صورت وجود).

```http
GET /api/admin/users/f4f84693-9f8e-4adf-b2a2-dbc93cc1ccf4
Authorization: Bearer <superAdminAccessToken>
```

---

## ۴) `PATCH /api/admin/users/:id`

ویرایش فیلدهای مجاز کاربر.

- **Content-Type:** `multipart/form-data` (برای فیلدهای متنی + فایل `avatar` اختیاری)
- یا فقط فیلدهای متنی/بولی؛ در صورت ارسال فایل با نام `avatar`، آواتار ذخیره و به‌روز می‌شود.

### فیلدهای قابل ارسال (همه اختیاری)

| فیلد                               | توضیح                      |
| ---------------------------------- | -------------------------- |
| `firstName`, `lastName`            | نام                        |
| `userType`                         | `INDIVIDUAL` \| `COMPANY`  |
| `companyName`, `companyNationalId` | در صورت شرکتی              |
| `role`                             | عنوان شغلی (رشته)          |
| `province`, `city`                 | شناسه استان/شهر (UUID)     |
| `avatarFileId`                     | UUID فایل از قبل آپلود شده |
| `avatar`                           | فایل باینری تصویر          |
| `isActive`                         | `true` / `false`           |

### نمونه

```http
PATCH /api/admin/users/:id
Authorization: Bearer <superAdminAccessToken>
Content-Type: multipart/form-data

firstName=علی&lastName=محمدی&isActive=true
```

---

## ۵) `DELETE /api/admin/users/:id`

**حذف نرم** — کاربر از دید ORM با `deletedAt` علامت‌گذاری می‌شود.  
**نمی‌توان** حساب خود را حذف کرد (`403`).

```http
DELETE /api/admin/users/:id
Authorization: Bearer <superAdminAccessToken>
```

پاسخ موفق: **`204 No Content`**

---

## ۶) بن و رفع بن

### بن

```http
PATCH /api/admin/users/:id/ban
Authorization: Bearer <superAdminAccessToken>
```

خودتان را نمی‌توانید بن کنید (`403`).

### رفع بن

```http
PATCH /api/admin/users/:id/unban
Authorization: Bearer <superAdminAccessToken>
```

---

## ۷) فعال / غیرفعال‌سازی

### فعال‌سازی (`isActive: true`)

```http
PATCH /api/admin/users/:id/activate
Authorization: Bearer <superAdminAccessToken>
```

### غیرفعال‌سازی (`isActive: false`)

```http
PATCH /api/admin/users/:id/deactivate
Authorization: Bearer <superAdminAccessToken>
```

خودتان را نمی‌توانید غیرفعال کنید (`403`).

---

## ۸) `PATCH /api/admin/users/:id/role`

تغییر نقش سیستمی.

**Body (JSON):**

```json
{
  "roleType": "ADMIN"
}
```

مقادیر مجاز: `USER`, `ADMIN`, `SUPER_ADMIN`.

- نمی‌توان نقش **خود** را عوض کرد (`403`).
- برای تغییر یا اعطای نقش به کاربر دیگر که `SUPER_ADMIN` است، **باید** درخواست‌دهنده خودش `SUPER_ADMIN` باشد (این اندپوینت‌ها همگی فقط سوپر ادمین‌اند).

```http
PATCH /api/admin/users/:id/role
Authorization: Bearer <superAdminAccessToken>
Content-Type: application/json

{"roleType":"USER"}
```

---

## خطاهای رایج

| وضعیت | معنی                                                    |
| ----- | ------------------------------------------------------- |
| `401` | توکن نامعتبر یا نبودن                                   |
| `403` | نقش `SUPER_ADMIN` نیست، یا عملیات روی خودتان ممنوع است  |
| `404` | کاربر یافت نشد                                          |
| `409` | شماره یا ایمیل تکراری (مخصوصاً هنگام `POST` ساخت کاربر) |

---

## Swagger

در محیط توسعه، تگ **`Admin — Users (Super Admin)`** را در Swagger UI برای همین مسیرها ببینید.
