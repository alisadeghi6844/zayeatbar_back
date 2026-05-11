# ثبت آگهی توسط ادمین

> **Base URL:** `http://your-domain.com/api`  
> **Authorization:** `Bearer <adminAccessToken>`  
> **Content-Type:** `multipart/form-data`  
> **دسترسی:** فقط `SUPER_ADMIN`

---

## Endpoint

`POST /api/admin/listings`

این API برای ساخت آگهی با دسترسی ادمین است و همه اطلاعات آگهی را دریافت می کند.

---

## قانون تعیین کاربر آگهی (الزامی)

برای تعیین وضعیت مالک آگهی، این قوانین اعمال می شود:

- `userId` (شناسه کاربر) اگر ارسال شود، آگهی مستقیم برای همان کاربر ساخته می شود.
- اگر `userId` ارسال نشود، `phone` (شماره موبایل ایران) الزامی است.
- اگر `userId` ارسال نشود، `phone` الزامی است. در صورتی که کاربری با این شماره پیدا نشود، آگهی به همان ادمینی که درخواست را ثبت کرده وصل می شود و اطلاعات شرکتی از دیتای ادمین گرفته می شود.

اگر `userId` و `phone` هر دو خالی باشند، درخواست با `400 Bad Request` رد می شود.

---

## فیلدهای Request Body

### 1) فیلدهای کاربر (حداقل یکی الزامی)

| فیلد | نوع | اجباری | توضیح |
|------|-----|--------|-------|
| `userId` | UUID | شرطی | اگر `phone` ارسال نشده باشد الزامی است |
| `phone` | string | شرطی | اگر `userId` ارسال نشده باشد الزامی است. موبایل ایران مثل `0912...` یا `+98912...` |
| `companyName` | string | اختیاری | وقتی `userId` ارسال نشده باشد، اگر کاربری با شماره پیدا نشود این فیلد توسط سرور نادیده گرفته می شود و نام شرکت از ادمین ثبت کننده می آید |

### 2) فیلدهای آگهی

| فیلد | نوع | اجباری | توضیح |
|------|-----|--------|-------|
| `title` | string | بله | عنوان آگهی |
| `type` | `BUY \| SELL` | بله | نوع آگهی |
| `categoryId` | UUID | بله | شناسه دسته بندی |
| `quantity` | number | بله | مقدار (باید مثبت باشد) |
| `unit` | `TON \| KILOGRAM \| NUMBER` | بله | واحد مقدار |
| `description` | string | خیر | توضیحات آگهی |
| `province` | string | بله | شناسه استان |
| `city` | string | بله | شناسه شهر |
| `priceType` | `FIXED \| NEGOTIABLE \| BARTER` | بله | مدل قیمت گذاری |
| `priceAmount` | number | شرطی | وقتی `priceType=FIXED` باشد الزامی است |
| `priceUnit` | enum | شرطی | وقتی `priceType=FIXED` باشد الزامی است و باید با `unit` سازگار باشد |
| `currency` | string | خیر | پیش فرض `IRR` |
| `isActive` | boolean | خیر | پیش فرض `true` |
| `attributes` | array | خیر | ویژگی های داینامیک آگهی |
| `images` | file[] | خیر | لیست فایل باینری تصاویر (حداکثر 10 تصویر). هر فایل باید با همان کلید `images` ارسال شود |

---

## نمونه درخواست (multipart/form-data)

این endpoint دقیقا مثل ثبت آگهی معمولی کاربر به صورت `multipart/form-data` کار می کند و فایل ها باید به شکل **لیست باینری** ارسال شوند.

### حالت اول: با `userId`

```http
POST /api/admin/listings
Authorization: Bearer <superAdminAccessToken>
Content-Type: multipart/form-data
```

فیلدهای فرم:

- `userId`: `4c6f9f1a-7b52-4f3f-8b27-5e6a81234567`
- `title`: `فروش ضایعات آلومینیوم`
- `type`: `SELL`
- `categoryId`: `5b5ddbf1-f17e-40d7-b2b6-e785f69b2334`
- `quantity`: `20`
- `unit`: `KILOGRAM`
- `province`: `5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f`
- `city`: `070d0f4a-6f59-4ebf-8c2e-308f26436778`
- `priceType`: `FIXED`
- `priceAmount`: `8500000`
- `priceUnit`: `TOMAN_PER_KILOGRAM`
- `images`: `(binary file 1)`
- `images`: `(binary file 2)`

### حالت دوم: بدون کاربر (فقط `phone`)

به جای `userId` این فیلدها را بفرست:

- `phone`: `09123456789`

### نمونه `curl` (لیست فایل باینری + فرم دیتا)

```bash
curl -X POST "http://your-domain.com/api/admin/listings" \
  -H "Authorization: Bearer <superAdminAccessToken>" \
  -H "Content-Type: multipart/form-data" \
  -F "phone=09123456789" \
  -F "title=فروش ضایعات آلومینیوم" \
  -F "type=SELL" \
  -F "categoryId=5b5ddbf1-f17e-40d7-b2b6-e785f69b2334" \
  -F "quantity=20" \
  -F "unit=KILOGRAM" \
  -F "province=5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f" \
  -F "city=070d0f4a-6f59-4ebf-8c2e-308f26436778" \
  -F "priceType=FIXED" \
  -F "priceAmount=8500000" \
  -F "priceUnit=TOMAN_PER_KILOGRAM" \
  -F "images=@/path/to/image-1.jpg" \
  -F "images=@/path/to/image-2.jpg"
```

---

## پاسخ موفق

`200 OK`

خروجی شامل آبجکت آگهی ساخته شده است (به همراه `ownerId` کاربر هدف و در صورت ارسال، `media` تصاویر).

---

## خطاهای رایج

| کد | پیام/علت |
|----|----------|
| `400` | `One of userId or phone is required` |
| `400` | `Invalid Iranian mobile number` |
| `400` | داده های آگهی نامعتبر (مثل ناسازگاری `priceUnit` با `unit`) |
| `401` | توکن معتبر نیست یا ارسال نشده |
| `403` | دسترسی لازم نیست (کاربر `SUPER_ADMIN` نیست) |

---

## نکات مهم کسب و کار

- اگر `priceType=FIXED` باشد، هر دو فیلد `priceAmount` و `priceUnit` اجباری هستند.
- تطابق `priceUnit` با `unit` باید رعایت شود.
- اولویت تعیین مالک با `userId` است؛ اگر `userId` ارسال شود، `phone` نادیده گرفته می شود.
- اگر `phone` ارسال شود، شماره به فرمت استاندارد ایران نرمالایز می شود و سپس کاربر جستجو می شود.
- اگر کاربر با شماره پیدا شود، آگهی به همان کاربر متصل می شود.
- اگر کاربر با `phone` پیدا نشود، آگهی به ادمین ثبت کننده وصل می شود و `contactPhone` برابر `phone` ارسالی است.
