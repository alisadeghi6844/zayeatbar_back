# مستند API احراز هویت (Auth) — برای اتصال فرانت‌اند

این فایل ترتیب پیشنهادی فراخوانی APIها و قرارداد پاسخ/خطا را برای توسعه‌دهنده فرانت یا Cursor خلاصه می‌کند.

## پایه آدرس و هدرها

- **Base URL (لوکال پیش‌فرض):** `http://localhost:4000` (پورت از `PORT` در `.env`، معمولاً `4000`)
- **همه درخواست‌ها:** `Content-Type: application/json`
- **توکن دسترسی (Access):** برای مسیرهای محافظت‌شده، هدر زیر را بفرستید:
  - `Authorization: Bearer <accessToken>`

> **tempToken** (بعد از `verify-otp` برای کاربر جدید) هم با همان فرمت Bearer در هدر `Authorization` به `complete-profile` ارسال می‌شود؛ فقط مقدار JWT متفاوت است.

---

## شکل پاسخ موفق و خطا

### مسیرهای بدون wrapper (خام)

این endpointها با دکوراتور `@SkipStandardResponse()` علامت‌گذاری شده‌اند؛ **بدنه پاسخ همان آبجکت برگشتی از کنترلر است** (بدون `success` / `data` بیرونی):

- `POST /auth/send-otp`
- `POST /auth/verify-otp`
- `POST /auth/complete-profile`
- `POST /auth/refresh`
- `GET /auth/me`
- `GET /users/me`

### مسیرهای با wrapper استاندارد

برای بقیه‌ی متدهای auth (مثل `register`, `login`, `logout`, `profile`)، اینترسپتور سراسری پاسخ را به شکل زیر می‌پیچد:

```json
{
  "success": true,
  "data": { /* همان خروجی سرویس */ },
  "timestamp": "2026-04-12T12:00:00.000Z"
}
```

### خطاها (HttpException)

بدنه تقریباً به این شکل است:

```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "...",
  "path": "/auth/...",
  "method": "POST",
  "message": "متن خطا",
  "errors": ["..."] 
}
```

فیلد `errors` ممکن است در خطای اعتبارسنجی (Validation) پر شود.

---

## جریان پیشنهادی: ورود / ثبت‌نام با OTP (شماره ایرانی)

### ۱) ارسال OTP — `POST /auth/send-otp`

**بدون wrapper** — پاسخ مستقیم:

**بدنه درخواست:**

```json
{
  "phone": "09123456789"
}
```

قالب شماره باید با اعتبارسنجی **موبایل ایران** سازگار باشد (مثلاً `09…`، `+989…`، `989…` طبق قوانین بک‌اند).

**پاسخ موفق (۲۰۰):**

```json
{
  "success": true
}
```

> در پاسخ، **کد OTP برگردانده نمی‌شود**؛ فقط از طریق SMS (یا در حالت توسعه با `SMS_MOCK=true` در لاگ سرور) دیده می‌شود.

**خطاهای رایج:**

| وضعیت | معنی تقریبی |
|--------|-------------|
| `400` | شماره نامعتبر یا بدنه نامعتبر |
| `429` | کمتر از **۶۰ ثانیه** از آخرین درخواست OTP برای همین شماره گذشته |
| `503` | ارسال SMS ناموفق (رکورد OTP جدید در دیتابیس حذف می‌شود) |

---

### ۲) تأیید OTP — `POST /auth/verify-otp`

**بدون wrapper**

**بدنه درخواست:**

```json
{
  "phone": "09123456789",
  "code": "48291"
}
```

`code` باید **دقیقاً ۵ رقم** باشد (`^\d{5}$`).

**پاسخ — کاربر از قبل در سیستم هست (`isNewUser: false`):**

```json
{
  "isNewUser": false,
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>"
}
```

**پاسخ — کاربر جدید (`isNewUser: true`):**

```json
{
  "isNewUser": true,
  "tempToken": "<jwt کوتاه‌عمر>"
}
```

- **`tempToken`** را برای مرحله‌ی بعد نگه دارید؛ عمر آن در بک‌اند محدود است (مثلاً حدود **۱۵ دقیقه**؛ مقدار دقیق در `TEMP_TOKEN_EXPIRES` بک‌اند).
- داخل JWT، `purpose` برابر `otp_register` و شماره در claim `phone` است (برای دیباگ/درک؛ فرانت فقط توکن را ذخیره کند).

**خطاهای رایج:**

| وضعیت | معنی |
|--------|------|
| `400` | شماره نامعتبر، کد اشتباه، یا OTP منقضی |
| `429` | بیش از حد تلاش اشتباه برای همان OTP (OTP از نظر منطقی باطل می‌شود؛ کاربر باید دوباره `send-otp` بزند) |

---

### ۳) تکمیل پروفایل (فقط کاربر جدید بعد از OTP) — `POST /auth/complete-profile`

**بدون wrapper**  
**گارد:** `TempTokenAuthGuard` — یعنی همان **`tempToken`** را به صورت Bearer بفرستید:

```
Authorization: Bearer <tempToken>
```

**بدنه درخواست:**

```json
{
  "firstName": "علی",
  "lastName": "محمدی",
  "province": "تهران",
  "city": "تهران",
  "userType": "INDIVIDUAL"
}
```

مقادیر `userType`: **`INDIVIDUAL`** | **`COMPANY`**

اگر `userType === "COMPANY"` باشد، فیلدهای **`companyName`** و **`role`** (طبق DTO) مورد انتظار/الزام اعتبارسنجی هستند.

**پاسخ موفق (۲۰۰):**

```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>"
}
```

**خطا:** `401` توکن نامعتبر/منقضی؛ `409` اگر با همان شماره قبلاً کاربر ساخته شده باشد.

---

### ۴) تازه‌سازی Access — `POST /auth/refresh`

**بدون wrapper**

**بدنه:**

```json
{
  "refreshToken": "<jwt ذخیره‌شده>"
}
```

**پاسخ:**

```json
{
  "accessToken": "<jwt جدید>"
}
```

> در این نسخه بک‌اند، پاسخ refresh **فقط accessToken** است؛ rotation برای refreshToken در پاسخ نیست.

**خطا:** `401` رفرش نامعتبر یا منقضی.

---

### ۵) خروج — `POST /auth/logout`

**با wrapper استاندارد**  
**گارد:** `AuthGuard` — نیاز به **`accessToken`** (نه temp).

**هدر:** `Authorization: Bearer <accessToken>`

**بدنه:** معمولاً خالی یا هر چیزی که فرانت بفرستد؛ منطق اصلی روی توکن است.

**پاسخ موفق (شکل wrapper):**

```json
{
  "success": true,
  "data": { "message": "Logged out successfully" },
  "timestamp": "..."
}
```

---

### ۶) اطلاعات کاربر فعلی (سبک) — `GET /auth/me`

**بدون wrapper**  
**گارد:** `AuthGuard` + Bearer **accessToken**

**پاسخ ۲۰۰:**

```json
{
  "id": "uuid",
  "phone": "...",
  "firstName": "...",
  "lastName": "...",
  "userType": "INDIVIDUAL",
  "isProfileComplete": true
}
```

`isProfileComplete`: وقتی **نام کوچک غیرخالی** و **`userType`** مقدار داشته باشد `true` می‌شود (طبق منطق فعلی بک‌اند).

---

### ۷) پروفایل (جزئیات بیشتر) — `GET /auth/profile`

**با wrapper**  
**گارد:** `AuthGuard`

**پاسخ موفق:**

```json
{
  "success": true,
  "data": {
    "id": "...",
    "phone": "...",
    "firstName": "...",
    "lastName": "..."
  },
  "timestamp": "..."
}
```

---

## مسیرهای جایگزین (بدون OTP)

### ثبت‌نام با رمز — `POST /auth/register`

**با wrapper**

**بدنه نمونه:**

```json
{
  "phone": "+989123456789",
  "password": "secret123",
  "firstName": "علی",
  "lastName": "محمدی",
  "userType": "INDIVIDUAL"
}
```

- `phone` در این مسیر با **`IsPhoneNumber()`** چک می‌شود؛ معمولاً فرمت **E.164** مثل `+989…` مناسب است (با `send-otp` که موبایل ایران را نرمال می‌کند متفاوت است).

**پاسخ `data`:** آبجکت شامل `user` (خلاصه) + `accessToken` + `refreshToken`.

---

### ورود با رمز — `POST /auth/login`

**با wrapper**

**بدنه:**

```json
{
  "phone": "+989123456789",
  "password": "secret123"
}
```

**پاسخ `data`:** مشابه register (کاربر + توکن‌ها).  
**خطا:** `401` اطلاعات ورود نامعتبر.

---

## جمع‌بندی ترتیب برای فرانت (OTP)

1. `POST /auth/send-otp` → `{ phone }` → `{ success: true }`
2. `POST /auth/verify-otp` → `{ phone, code }`
   - اگر `isNewUser: false` → توکن‌ها را ذخیره کنید؛ جریان تمام.
   - اگر `isNewUser: true` → `tempToken` را نگه دارید.
3. در صورت کاربر جدید: فرم تکمیل پروفایل → `POST /auth/complete-profile` با Bearer **`tempToken`**
4. بعد از داشتن `refreshToken`: در انقضای access → `POST /auth/refresh`
5. خروج: `POST /auth/logout` با Bearer **accessToken**
6. نمایش وضعیت کاربر: `GET /auth/me` با Bearer **accessToken**

---

## مرجع Swagger

اگر سرور لوکال است: **`http://localhost:4000/api/docs`** (طبق `main.ts`).

---

## نکات پیاده‌سازی فرانت

- برای endpointهای **با wrapper**، داده‌ی واقعی داخل **`response.data.data`** است (نام‌گذاری axios) یا در `fetch` بعد از `json()` فیلد `data`.
- برای endpointهای **SkipStandardResponse**، همان **`response.data`** (یا بدنه خام JSON) همان آبجکت نهایی است.
- خطاها: علاوه بر `status` HTTP، بدنه‌ی JSON خطا را برای `message` / `errors` بخوانید.
