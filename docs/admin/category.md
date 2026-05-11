# مدیریت دسته‌بندی — مستندات API

> **Base URL:** `http://your-domain.com/api`
> **Content-Type:** `application/json`
> اندپوینت‌های `admin` نیاز به هدر `Authorization: Bearer <accessToken>` دارند.

---

## فهرست اندپوینت‌ها

| روش      | آدرس                                              | دسترسی  | توضیح                            |
|----------|---------------------------------------------------|---------|----------------------------------|
| `GET`    | `/api/categories`                                 | عمومی   | درخت دسته‌بندی‌های فعال           |
| `GET`    | `/api/categories/:id`                             | عمومی   | یک دسته‌بندی به همراه ویژگی‌ها    |
| `GET`    | `/api/categories/:categoryId/attributes`          | عمومی   | ویژگی‌های یک دسته‌بندی            |
| `POST`   | `/api/admin/categories`                           | ادمین   | ایجاد دسته‌بندی جدید             |
| `PATCH`  | `/api/admin/categories/:id`                       | ادمین   | ویرایش دسته‌بندی                  |
| `PATCH`  | `/api/admin/categories/:id/homepage-visibility`   | ادمین   | تغییر وضعیت نمایش در صفحه اصلی    |
| `DELETE` | `/api/admin/categories/:id`                       | ادمین   | حذف دسته‌بندی                     |
| `GET`    | `/api/admin/categories`                           | ادمین   | همه دسته‌بندی‌ها (شامل غیرفعال)   |
| `POST`   | `/api/admin/categories/:categoryId/attributes`    | ادمین   | افزودن ویژگی به دسته‌بندی         |
| `PATCH`  | `/api/admin/attributes/:id`                       | ادمین   | ویرایش ویژگی                      |
| `DELETE` | `/api/admin/attributes/:id`                       | ادمین   | حذف ویژگی (گزینه‌ها هم پاک می‌شوند)|
| `POST`   | `/api/admin/attributes/:attributeId/options`      | ادمین   | افزودن گزینه به ویژگی SELECT      |
| `PATCH`  | `/api/admin/attribute-options/:optionId`          | ادمین   | ویرایش گزینه                      |
| `DELETE` | `/api/admin/attribute-options/:optionId`          | ادمین   | حذف گزینه                        |

---

## بخش اول — دسته‌بندی‌ها

---

### `GET /api/categories`

درخت کامل دسته‌بندی‌های فعال (`isActive: true`). برای نمایش منو یا انتخاب دسته در فرانت‌اند استفاده می‌شود.

**پاسخ موفق — `200 OK`**

```json
[
  {
    "id": "uuid-1",
    "name": "الکترونیک",
    "slug": "electronics",
    "image": "https://cdn.example.com/electronics.png",
    "isActive": true,
    "children": [
      {
        "id": "uuid-2",
        "name": "موبایل",
        "slug": "mobile",
        "image": null,
        "isActive": true,
        "children": []
      }
    ]
  }
]
```

---

### `GET /api/categories/:id`

یک دسته‌بندی فعال به همراه لیست ویژگی‌هایش (برای رندر فرم داینامیک).

**پاسخ موفق — `200 OK`**

```json
{
  "id": "uuid-2",
  "name": "موبایل",
  "slug": "mobile",
  "image": null,
  "isActive": true,
  "attributes": [
    {
      "id": "attr-uuid",
      "name": "RAM",
      "key": "ram",
      "type": "SELECT",
      "isRequired": true,
      "isFilterable": true,
      "order": 0,
      "options": [
        { "id": "opt-1", "label": "4GB", "value": "4gb" },
        { "id": "opt-2", "label": "8GB", "value": "8gb" }
      ]
    }
  ]
}
```

**خطاها**

| کد  | دلیل                               |
|-----|------------------------------------|
| 404 | دسته‌بندی پیدا نشد یا غیرفعال است |

---

### `POST /api/admin/categories`

ایجاد دسته‌بندی جدید. برای ایجاد زیردسته، فیلد `parentId` را ارسال کنید.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**

```json
{
  "name": "موبایل",
  "slug": "mobile",
  "image": "https://cdn.example.com/mobile.png",
  "isActive": true,
  "parentId": "uuid-parent"
}
```

| فیلد       | نوع     | اجباری | توضیح                                                |
|------------|---------|--------|------------------------------------------------------|
| `name`     | string  | بله    | نام دسته (حداکثر ۱۵۰ کاراکتر)                       |
| `slug`     | string  | بله    | شناسه URL-safe — فقط حروف کوچک، عدد و خط تیره       |
| `image`    | string  | خیر   | آدرس تصویر (حداکثر ۵۰۰ کاراکتر)                     |
| `isActive` | boolean | خیر   | پیش‌فرض: `true`                                      |
| `showOnHomePage` | boolean | خیر   | نمایش در صفحه اصلی — پیش‌فرض: `false`               |
| `parentId` | UUID    | خیر   | آی‌دی دسته‌بندی والد (برای ایجاد زیردسته)            |

**پاسخ موفق — `201 Created`**

```json
{
  "id": "uuid-new",
  "name": "موبایل",
  "slug": "mobile",
  "image": "https://cdn.example.com/mobile.png",
  "isActive": true,
  "parent": { "id": "uuid-parent", "name": "الکترونیک" },
  "createdAt": "2026-04-13T10:00:00.000Z",
  "updatedAt": "2026-04-13T10:00:00.000Z"
}
```

**خطاها**

| کد  | دلیل                              |
|-----|-----------------------------------|
| 400 | فرمت slug نامعتبر                 |
| 401 | توکن ندارد یا منقضی شده            |
| 403 | کاربر ادمین نیست                  |
| 404 | `parentId` در سیستم وجود ندارد   |
| 409 | slug تکراری است                   |

---

### `GET /api/admin/categories`

درخت کامل همه دسته‌بندی‌ها شامل غیرفعال‌ها. ساختار پاسخ مانند `GET /api/categories` است.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Query Params (اختیاری)**

| پارامتر    | نوع     | توضیح |
|------------|---------|-------|
| `name`     | string  | فیلتر بخشی روی نام دسته و زیر‌دسته‌ها |
| `isActive` | boolean | فیلتر وضعیت فعال/غیرفعال روی دسته و زیر‌دسته‌ها |

> فیلتر به‌صورت بازگشتی روی کل درخت اعمال می‌شود. اگر یک زیر‌دسته با فیلتر match شود، شاخه والد آن هم برای حفظ ساختار در خروجی باقی می‌ماند.

**نمونه**
```
GET /api/admin/categories?name=آهن
GET /api/admin/categories?name=آهن&isActive=true
```

---

### `PATCH /api/admin/categories/:id`

ویرایش اطلاعات یک دسته‌بندی. همه فیلدها اختیاری هستند.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body** (همه فیلدها اختیاری)

```json
{
  "name": "موبایل و تبلت",
  "isActive": false,
  "showOnHomePage": true
}
```

**پاسخ موفق — `200 OK`** — آبجکت کامل دسته‌بندی به‌روزرسانی‌شده.

**خطاها**

| کد  | دلیل                              |
|-----|-----------------------------------|
| 404 | دسته‌بندی پیدا نشد               |
| 409 | slug جدید تکراری است             |

---

### `DELETE /api/admin/categories/:id`

حذف دسته‌بندی. اگر دسته‌بندی فرزند داشته باشد، خطا می‌دهد.

**Headers**
```
Authorization: Bearer <accessToken>
```

**پاسخ موفق — `204 No Content`**

**خطاها**

| کد  | دلیل                                        |
|-----|---------------------------------------------|
| 400 | دسته‌بندی دارای زیردسته است و قابل حذف نیست|
| 404 | دسته‌بندی پیدا نشد                          |

---

### `PATCH /api/admin/categories/:id/homepage-visibility`

تغییر فلگ نمایش دسته‌بندی در صفحه اصلی.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**

```json
{
  "showOnHomePage": true
}
```

| فیلد | نوع | اجباری | توضیح |
|------|-----|--------|-------|
| `showOnHomePage` | boolean | بله | اگر `true` باشد، دسته‌بندی برای نمایش در صفحه اصلی علامت‌گذاری می‌شود |

**پاسخ موفق — `200 OK`** — آبجکت کامل دسته‌بندی به‌روزرسانی‌شده.

---

## بخش دوم — ویژگی‌ها (Attributes)

هر دسته‌بندی می‌تواند ویژگی‌های خاص خودش را داشته باشد. این ویژگی‌ها برای رندر فرم داینامیک در فرانت‌اند استفاده می‌شوند.

### انواع ویژگی (`type`)

| نوع       | فیلد فرم در فرانت‌اند   |
|-----------|------------------------|
| `TEXT`    | input متنی             |
| `NUMBER`  | input عددی             |
| `SELECT`  | dropdown               |
| `BOOLEAN` | toggle / checkbox      |

---

### `GET /api/categories/:categoryId/attributes`

لیست ویژگی‌های یک دسته‌بندی به‌همراه گزینه‌ها (برای نوع SELECT).

**پاسخ موفق — `200 OK`**

```json
[
  {
    "id": "attr-uuid-1",
    "name": "RAM",
    "key": "ram",
    "type": "SELECT",
    "isRequired": true,
    "isFilterable": true,
    "order": 0,
    "options": [
      { "id": "opt-1", "label": "4GB", "value": "4gb" },
      { "id": "opt-2", "label": "8GB", "value": "8gb" },
      { "id": "opt-3", "label": "16GB", "value": "16gb" }
    ]
  },
  {
    "id": "attr-uuid-2",
    "name": "رنگ",
    "key": "color",
    "type": "TEXT",
    "isRequired": false,
    "isFilterable": false,
    "order": 1,
    "options": []
  }
]
```

---

### `POST /api/admin/categories/:categoryId/attributes`

افزودن ویژگی جدید به یک دسته‌بندی.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**

```json
{
  "name": "RAM",
  "key": "ram",
  "type": "SELECT",
  "isRequired": true,
  "isFilterable": true,
  "order": 0,
  "options": [
    { "label": "4GB", "value": "4gb" },
    { "label": "8GB", "value": "8gb" }
  ]
}
```

| فیلد          | نوع                              | اجباری | توضیح                                              |
|---------------|----------------------------------|--------|----------------------------------------------------|
| `name`        | string                           | بله    | نام نمایشی ویژگی (مثلاً «حجم RAM»)                 |
| `key`         | string                           | بله    | کلید یکتا در دسته — فقط `snake_case` کوچک          |
| `type`        | `TEXT\|NUMBER\|SELECT\|BOOLEAN`  | بله    | نوع ویژگی                                          |
| `isRequired`  | boolean                          | خیر   | اجباری بودن هنگام ثبت آگهی — پیش‌فرض: `false`      |
| `isFilterable`| boolean                          | خیر   | استفاده در فیلتر جستجو — پیش‌فرض: `false`          |
| `order`       | integer                          | خیر   | ترتیب نمایش در فرم — پیش‌فرض: `0`                  |
| `options`     | array                            | خیر   | گزینه‌ها (فقط برای نوع `SELECT`)                   |

**پاسخ موفق — `201 Created`**

```json
{
  "id": "attr-uuid-new",
  "name": "RAM",
  "key": "ram",
  "type": "SELECT",
  "isRequired": true,
  "isFilterable": true,
  "order": 0,
  "categoryId": "uuid-category",
  "options": [
    { "id": "opt-1", "label": "4GB", "value": "4gb" },
    { "id": "opt-2", "label": "8GB", "value": "8gb" }
  ]
}
```

**خطاها**

| کد  | دلیل                                         |
|-----|----------------------------------------------|
| 404 | دسته‌بندی پیدا نشد                           |
| 409 | `key` تکراری در همین دسته‌بندی است           |

---

### `PATCH /api/admin/attributes/:id`

ویرایش ویژگی. فیلد `key` قابل تغییر نیست.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body** (همه فیلدها اختیاری)

```json
{
  "name": "حجم RAM",
  "isRequired": true,
  "order": 1
}
```

**پاسخ موفق — `200 OK`** — آبجکت کامل ویژگی به‌روزرسانی‌شده.

---

### `DELETE /api/admin/attributes/:id`

حذف ویژگی. تمام گزینه‌های مربوطه (`options`) نیز به‌صورت آبشاری حذف می‌شوند.

**Headers**
```
Authorization: Bearer <accessToken>
```

**پاسخ موفق — `204 No Content`**

---

## بخش سوم — گزینه‌های ویژگی SELECT

---

### `POST /api/admin/attributes/:attributeId/options`

افزودن گزینه جدید به یک ویژگی از نوع `SELECT`.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**

```json
{
  "label": "16GB",
  "value": "16gb"
}
```

| فیلد    | نوع    | اجباری | توضیح                         |
|---------|--------|--------|-------------------------------|
| `label` | string | بله    | متن نمایشی در dropdown         |
| `value` | string | بله    | مقداری که در DB ذخیره می‌شود  |

**پاسخ موفق — `201 Created`**

```json
{
  "id": "opt-uuid-new",
  "label": "16GB",
  "value": "16gb",
  "attributeId": "attr-uuid"
}
```

**خطاها**

| کد  | دلیل                              |
|-----|-----------------------------------|
| 400 | ویژگی از نوع SELECT نیست          |
| 404 | ویژگی پیدا نشد                    |

---

### `PATCH /api/admin/attribute-options/:optionId`

ویرایش یک گزینه.

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**

```json
{
  "label": "۱۶ گیگابایت",
  "value": "16gb"
}
```

**پاسخ موفق — `200 OK`** — آبجکت کامل گزینه به‌روزرسانی‌شده.

---

### `DELETE /api/admin/attribute-options/:optionId`

حذف یک گزینه.

**Headers**
```
Authorization: Bearer <accessToken>
```

**پاسخ موفق — `204 No Content`**

---

## ساختار داده‌ها (Entity Reference)

### Category

```
id          UUID       — کلید اصلی
name        string     — نام دسته
slug        string     — شناسه URL-safe (یکتا)
image       string?    — آدرس تصویر
isActive    boolean    — پیش‌فرض: true
parent      Category?  — والد (nullable برای ریشه)
children    Category[] — زیردسته‌ها
attributes  CategoryAttribute[]
createdAt   Date
updatedAt   Date
```

### CategoryAttribute

```
id           UUID          — کلید اصلی
categoryId   UUID          — کلید خارجی
name         string        — نام نمایشی
key          string        — کلید snake_case (یکتا در دسته)
type         AttributeType — TEXT | NUMBER | SELECT | BOOLEAN
isRequired   boolean
isFilterable boolean
order        int
options      AttributeOption[]
```

### AttributeOption

```
id           UUID   — کلید اصلی
attributeId  UUID   — کلید خارجی
label        string — متن نمایشی
value        string — مقدار ذخیره‌شده
```

---

## سناریوی کامل — اضافه کردن دسته موبایل با ویژگی‌ها

```
1. ایجاد دسته‌بندی والد
   POST /api/admin/categories
   { "name": "الکترونیک", "slug": "electronics" }
   → id: "cat-1"

2. ایجاد زیردسته
   POST /api/admin/categories
   { "name": "موبایل", "slug": "mobile", "parentId": "cat-1" }
   → id: "cat-2"

3. افزودن ویژگی SELECT
   POST /api/admin/categories/cat-2/attributes
   {
     "name": "RAM",
     "key": "ram",
     "type": "SELECT",
     "isRequired": true,
     "isFilterable": true,
     "options": [
       { "label": "4GB", "value": "4gb" },
       { "label": "8GB", "value": "8gb" }
     ]
   }

4. افزودن ویژگی TEXT
   POST /api/admin/categories/cat-2/attributes
   { "name": "رنگ", "key": "color", "type": "TEXT" }

5. دریافت اطلاعات دسته برای رندر فرم
   GET /api/categories/cat-2
   → دسته + همه ویژگی‌ها + گزینه‌ها
```

---

## رندر فرم داینامیک در فرانت‌اند

پس از دریافت `GET /api/categories/:id`، بر اساس `type` هر ویژگی فرم را رندر کنید:

```
type = TEXT     → <input type="text" />
type = NUMBER   → <input type="number" />
type = SELECT   → <select> با options دریافتی
type = BOOLEAN  → <input type="checkbox" /> یا toggle
```

هنگام ثبت آگهی، مقادیر فیلدها را با `key` ویژگی ذخیره کنید:

```json
{
  "categoryId": "cat-2",
  "attributeValues": [
    { "key": "ram", "value": "8gb" },
    { "key": "color", "value": "مشکی" }
  ]
}
```
