# راهنمای پیکربندی Swagger

## نصب Dependencies

```bash
pnpm add @nestjs/swagger swagger-ui-express
```

## ویژگی‌های پیاده‌سازی شده

### 1. کانفیگ اصلی Swagger
- فایل: `src/config/swagger.config.ts`
- شامل تنظیمات کامل UI و امنیت
- پشتیبانی از چندین محیط (dev, staging, production)

### 2. Decorators سفارشی
- فایل: `src/common/decorators/swagger.decorators.ts`
- `@ApiEndpoint()` - برای تعریف endpoint ها
- `@ApiAuth()` - برای احراز هویت
- `@ApiSuccessResponse()` - برای پاسخ‌های موفق
- `@ApiErrorResponses()` - برای پاسخ‌های خطا
- `@ApiPaginationQuery()` - برای pagination

### 3. DTOs استاندارد
- `PaginationDto` - برای pagination
- `SuccessResponseDto` - برای پاسخ‌های موفق
- `ErrorResponseDto` - برای پاسخ‌های خطا
- `IdParamDto` - برای پارامترهای ID

### 4. Utils و Helper Functions
- `createPaginatedResponseSchema()` - برای schema های paginated
- `createSuccessResponseSchema()` - برای schema های موفق
- `createErrorResponseSchema()` - برای schema های خطا

### 5. Middleware امنیتی
- `SwaggerAuthMiddleware` - برای محافظت از swagger در production

## نحوه استفاده

### 1. در Controller ها

```typescript
import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { 
  ApiEndpoint, 
  ApiAuth, 
  ApiSuccessResponse,
  ApiPaginationQuery 
} from '../common';

@ApiTags('users')
@Controller('users')
export class UsersController {
  
  @Get()
  @ApiEndpoint('Get all users', 'Retrieve paginated list of users')
  @ApiPaginationQuery()
  @ApiSuccessResponse('Users retrieved successfully')
  async findAll() {
    // implementation
  }

  @Post()
  @ApiAuth()
  @ApiEndpoint('Create user', 'Create a new user account')
  @ApiSuccessResponse('User created successfully')
  async create(@Body() createUserDto: CreateUserDto) {
    // implementation
  }
}
```

### 2. در DTOs

```typescript
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    format: 'email'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'strongPassword123',
    minLength: 8
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Doe'
  })
  @IsString()
  name?: string;
}
```

### 3. در Entities

```typescript
import { Entity, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntity } from '../common';

@Entity('users')
export class User extends BaseEntity {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com'
  })
  @Column({ unique: true })
  email: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe'
  })
  @Column()
  name: string;
}
```

## دسترسی به مستندات

- **Development**: `http://localhost:4000/api/docs`
- **JSON Schema**: `http://localhost:4000/api/docs-json`

## امنیت در Production

در محیط production، swagger با احراز هویت ساده محافظت می‌شود:
- Username: admin (قابل تغییر در env)
- Password: admin123 (قابل تغییر در env)

## متغیرهای محیطی

```env
# Swagger Configuration
SWAGGER_USERNAME=admin
SWAGGER_PASSWORD=your-secure-password
```

## نکات مهم

1. همیشه از decorators سفارشی استفاده کنید
2. برای هر endpoint، description مناسب بنویسید
3. مثال‌های واقعی در ApiProperty قرار دهید
4. از validation decorators همراه با swagger استفاده کنید
5. در production، swagger را محافظت کنید

## مثال کامل Controller

```typescript
@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  
  @Get()
  @ApiEndpoint('Get restaurants', 'Get paginated list of restaurants')
  @ApiPaginationQuery()
  @ApiSuccessResponse('Restaurants retrieved successfully')
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.restaurantsService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiEndpoint('Get restaurant by ID', 'Get detailed information about a restaurant')
  @ApiIdParam('id', 'Restaurant identifier')
  @ApiSuccessResponse('Restaurant retrieved successfully')
  async findOne(@Param() params: IdParamDto) {
    return this.restaurantsService.findOne(params.id);
  }

  @Post()
  @ApiAuth()
  @ApiEndpoint('Create restaurant', 'Create a new restaurant')
  @ApiSuccessResponse('Restaurant created successfully')
  async create(@Body() createRestaurantDto: CreateRestaurantDto) {
    return this.restaurantsService.create(createRestaurantDto);
  }
}
```