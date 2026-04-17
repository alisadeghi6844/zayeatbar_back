# مستندات API استان و شهر (Public)

> **Base URL:** `http://localhost:4000/api`
>  
> این APIها عمومی هستند و **نیازی به توکن** ندارند.

---

## `GET /api/provinces`

دریافت لیست کامل استان‌های ایران.

### نمونه درخواست

```http
GET /api/provinces
```

### نمونه پاسخ `200 OK`

```json
[
  {
    "id": 100,
    "name": "مرکزی",
    "slug": "مرکزی",
    "tel_prefix": "086"
  },
  {
    "id": 101,
    "name": "گیلان",
    "slug": "گیلان",
    "tel_prefix": "013"
  }
]
```

---

## `GET /api/cities`

دریافت لیست کامل شهرهای ایران.

### Query Params (اختیاری)

| پارامتر      | نوع     | توضیح |
|--------------|---------|-------|
| `provinceId` | number  | فقط شهرهای یک استان خاص |
| `name`       | string  | جستجوی بخشی روی نام شهر |

### نمونه درخواست

```http
GET /api/cities
GET /api/cities?provinceId=118
GET /api/cities?name=تهران
GET /api/cities?provinceId=118&name=تهران
```

### نمونه پاسخ `200 OK`

```json
[
  {
    "id": 1180011001307,
    "name": "تهران",
    "slug": "تهران",
    "province_id": 118,
    "county_id": 1180011
  }
]
```
