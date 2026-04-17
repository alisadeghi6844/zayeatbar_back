# Car Backend API

یک API قدرتمند و قابل استفاده مجدد برای مدیریت خودروها با استفاده از NestJS و PostgreSQL.

## ویژگی‌های کلیدی

- ✅ زیرساخت قابل استفاده مجدد و اصولی
- ✅ اتصال به PostgreSQL با TypeORM
- ✅ مدیریت کانفیگ با Environment Variables
- ✅ Validation و Error Handling
- ✅ Pagination پیشرفته
- ✅ Base Entity و Service برای توسعه سریع
- ✅ Response Interceptor برای یکسان‌سازی پاسخ‌ها
- ✅ Global Exception Filter

## پیش‌نیازها

- Node.js (نسخه 18 یا بالاتر)
- PostgreSQL
- pnpm

## نصب و راه‌اندازی

### 1. نصب وابستگی‌ها
```bash
pnpm install
```

### 2. تنظیم دیتابیس
PostgreSQL را نصب کرده و یک دیتابیس جدید ایجاد کنید:
```sql
CREATE DATABASE zayeatbar_db;
```

### 3. تنظیم متغیرهای محیطی
فایل `.env` را کپی کرده و مقادیر مناسب را وارد کنید:
```bash
cp .env.example .env
```

متغیرهای مهم:
- `DB_HOST`: آدرس سرور PostgreSQL
- `DB_PORT`: پورت PostgreSQL (معمولاً 5432)
- `DB_USERNAME`: نام کاربری دیتابیس
- `DB_PASSWORD`: رمز عبور دیتابیس
- `DB_NAME`: نام دیتابیس
- `PORT`: پورت اجرای سرور (4000)

### 4. اجرای برنامه

#### حالت توسعه:
```bash
pnpm run start:dev
```

#### حالت تولید:
```bash
pnpm run build
pnpm run start:prod
```

سرور روی پورت 4000 اجرا خواهد شد: http://localhost:4000

## ساختار پروژه

```
src/
├── common/                 # کامپوننت‌های مشترک
│   ├── entities/          # Base Entity
│   ├── services/          # Base Service
│   ├── dto/              # DTOs مشترک
│   ├── interfaces/       # Interfaces
│   ├── decorators/       # Decorators سفارشی
│   ├── filters/          # Exception Filters
│   ├── interceptors/     # Interceptors
│   └── pipes/            # Validation Pipes
├── config/               # تنظیمات کانفیگ
├── modules/              # ماژول‌های برنامه
│   └── users/           # ماژول کاربران (نمونه)
└── main.ts              # نقطه ورود برنامه
```

## API Endpoints

### Health Check
- `GET /health` - بررسی وضعیت سرور

### Users (نمونه)
- `GET /users` - لیست کاربران با pagination
- `GET /users/:id` - جزئیات کاربر
- `GET /users/email/:email` - جستجو با ایمیل
- `POST /users` - ایجاد کاربر جدید
- `PATCH /users/:id` - بروزرسانی کاربر
- `DELETE /users/:id` - حذف کاربر

## استفاده از Base Classes

### ایجاد Entity جدید:
```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('cars')
export class Car extends BaseEntity {
  @Column()
  brand: string;

  @Column()
  model: string;
}
```

### ایجاد Service جدید:
```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../common/services/base.service';
import { Car } from './entities/car.entity';

@Injectable()
export class CarsService extends BaseService<Car> {
  constructor(
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
  ) {
    super(carRepository);
  }
}
```

## تست

```bash
# تست‌های واحد
pnpm run test

# تست‌های e2e
pnpm run test:e2e

# Coverage
pnpm run test:cov
```

## مشارکت

1. Fork کنید
2. Branch جدید ایجاد کنید
3. تغییرات را commit کنید
4. Push کنید
5. Pull Request ایجاد کنید