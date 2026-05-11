# مستندات API دسته‌بندی (Public)

> **Base URL:** `http://localhost:4000/api`  
> این APIها **عمومی** هستند و **نیازی به احراز هویت (Bearer token)** ندارند.

پاسخ‌ها با اینترسپتور استاندارد به شکل زیر برمی‌گردند:

```json
{
  "success": true,
  "data": …,
  "timestamp": "2026-04-17T12:00:00.000Z"
}
```

---

## فیلد `imagePath` (مسیر تصویر دسته)

در همهٔ پاسخ‌هایی که آبجکت دسته (`Category`) برمی‌گردد، برای **هر نود** (ریشه و زیر‌دسته‌ها) فیلد **`imagePath`** همیشه در JSON وجود دارد:

| مقدار | معنی |
|--------|------|
| رشته | مسیر عمومی فایل برای نمایش در اپ، مثلاً `/uploads/categories/نام-فایل.jpg` (نسبت به هاست API؛ معمولاً با `http(s)://` و دامنه ترکیب کنید) |
| `null` | برای این دسته تصویر ثبت نشده است |

**نکته:** آبجکت داخلی فایل (`imageFile`) در پاسخ **برگردانده نمی‌شود**؛ فقط **`imagePath`** برای کلاینت کافی است.

---

## لیست دسته‌بندی‌ها (درخت، فقط فعال)

هر دو endpoint زیر **یکسان** هستند؛ یکی برای مسیر کوتاه، دیگری زیر `client` برای هم‌راستایی با اپ موبایل.

| روش | مسیر |
|-----|------|
| پیشنهادی | `GET /api/categories` |
| جایگزین | `GET /api/client/categories` |

### رفتار

- فقط دسته‌های **`isActive: true`** برگردانده می‌شوند.
- ساختار **درختی**: ریشه‌ها با **`children`** تو در تو (چند سطح، مطابق پیاده‌سازی سرور).
- هر نود شامل **`id`**, **`name`**, **`parentId`**, **`isActive`**, **`imagePath`** و **`children`** است؛ در صورت نیاز **`parent`** و **`parentName`** هم ممکن است مفید باشند.

### نمونه درخواست

```http
GET /api/categories
```

یا:

```http
GET /api/client/categories
```

#### فیلتر دسته‌های صفحه اصلی

برای گرفتن فقط دسته‌هایی که ادمین برای صفحه اصلی فعال کرده (فلگ `showOnHomePage=true`):

```http
GET /api/client/categories?showOnHomePage=true
```

### نمونهٔ خلاصهٔ `data` (یک ریشه با یک زیر‌دسته)

```json
[
  {
    "id": "…",
    "name": "فلزات",
    "parentId": null,
    "isActive": true,
    "imagePath": "/uploads/categories/a.jpg",
    "parentName": null,
    "children": [
      {
        "id": "…",
        "name": "آهن",
        "parentId": "…",
        "isActive": true,
        "imagePath": null,
        "parentName": "فلزات",
        "children": []
      }
    ]
  }
]
```

(فیلدهای دیگر مثل `createdAt` در صورت وجود در entity در پاسخ واقعی می‌آیند.)

---

## یک دسته (جزئیات + اتریبیوت‌ها)

`GET /api/categories/:id`

- **Auth:** ندارد  
- در صورت نبودن دسته: `404`
- درخت **`children`** با **`imagePath`** برای هر سطح (مثل لیست عمومی) برمی‌گردد؛ **`attributes`** و **`attributes.options`** برای فرم ثبت آگهی همراه است.

برای فرم ثبت آگهی، معمولاً بعد از انتخاب دسته، endpoint اتریبیوت‌ها را هم بزنید (پایین).

---

## اتریبیوت‌های یک دسته (فیلدهای داینامیک فرم)

برای اپلیکیشن کاربر، مسیر **`client`** توصیه می‌شود چون فقط برای دسته **فعال** پاسخ می‌دهد.

| روش | مسیر | یادداشت |
|-----|------|---------|
| پیشنهادی | `GET /api/client/categories/:categoryId/attributes` | دسته غیرفعال → `404` |
| جایگزین | `GET /api/categories/:categoryId/attributes` | وجود دسته را چک می‌کند؛ بدون فیلتر `isActive` روی دسته |

### نمونه

```http
GET /api/client/categories/f866f6b5-6d3e-4dc0-b747-0f1eb3f81f69/attributes
```

---

## Swagger

مستندات تعاملی: `http://localhost:4000/api/docs`  
تگ‌ها: **Categories**، **Client — Categories**، **Attributes**.
