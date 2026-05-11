# مستند API احراز هویت (Auth) — برای اتصال فرانت‌اند

این فایل ترتیب پیشنهادی فراخوانی APIها و قرارداد پاسخ/خطا را برای توسعه‌دهنده فرانت یا Cursor خلاصه می‌کند.

## پایه آدرس و هدرها

- **Base URL (لوکال پیش‌فرض):** `http://localhost:4000` (پورت از `PORT` در `.env`، معمولاً `4000`)
- **همه درخواست‌ها:** `Content-Type: application/json`
- **توکن دسترسی (Access):** برای مسیرهای محافظت‌شده، هدر زیر را بفرستید:
  - `Authorization: Bearer <accessToken>`

## شکل پاسخ موفق و خطا

### مسیرهای بدون wrapper (خام)

این endpointها با دکوراتور `@SkipStandardResponse()` علامت‌گذاری شده‌اند؛ **بدنه پاسخ همان آبجکت برگشتی از کنترلر است** (بدون `success` / `data` بیرونی):

- `POST /auth/send-otp`
- `POST /auth/verify-otp`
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

## جریان پیشنهادی: ورود/ایجاد کاربر با OTP (شماره ایرانی)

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

**پاسخ موفق (برای کاربر موجود یا جدید):**

```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<jwt>"
}
```

اگر شماره قبلاً وجود داشته باشد، کاربر لاگین می‌شود.  
اگر شماره جدید باشد، همان‌جا کاربر ساخته می‌شود (با `userType=INDIVIDUAL` به‌صورت پیش‌فرض) و سپس توکن‌ها برمی‌گردند.

**خطاهای رایج:**

| وضعیت | معنی |
|--------|------|
| `400` | شماره نامعتبر، کد اشتباه، یا OTP منقضی |
| `429` | بیش از حد تلاش اشتباه برای همان OTP (OTP از نظر منطقی باطل می‌شود؛ کاربر باید دوباره `send-otp` بزند) |

---

### فیلدهای اختیاری هنگام `verify-otp`

```json
{
  "firstName": "علی",
  "lastName": "محمدی",
  "province": "تهران",
  "city": "تهران",
  "userType": "INDIVIDUAL"
}
```

فیلدهای بالا اختیاری هستند و اگر در `verify-otp` فرستاده شوند، فقط هنگام ساخت کاربر جدید ذخیره می‌شوند.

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
   - اگر شماره موجود باشد: لاگین
   - اگر شماره جدید باشد: ساخت کاربر و لاگین (خروجی هر دو حالت یکسان است)
3. بعد از داشتن `refreshToken`: در انقضای access → `POST /auth/refresh`
4. خروج: `POST /auth/logout` با Bearer **accessToken**
5. نمایش وضعیت کاربر: `GET /auth/me` با Bearer **accessToken**

---

## مرجع Swagger

اگر سرور لوکال است: **`http://localhost:4000/api/docs`** (طبق `main.ts`).

---

## نکات پیاده‌سازی فرانت

- برای endpointهای **با wrapper**، داده‌ی واقعی داخل **`response.data.data`** است (نام‌گذاری axios) یا در `fetch` بعد از `json()` فیلد `data`.
- برای endpointهای **SkipStandardResponse**، همان **`response.data`** (یا بدنه خام JSON) همان آبجکت نهایی است.
- خطاها: علاوه بر `status` HTTP، بدنه‌ی JSON خطا را برای `message` / `errors` بخوانید.
