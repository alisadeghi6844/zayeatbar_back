import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, Max, IsBoolean, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';

export class ListingSearchQueryDto {
  @ApiPropertyOptional({
    description: 'متن جستجوی کاربر - تمام آگهی‌های مرتبط بر اساس تطابق رتبه‌بندی می‌شوند',
    example: 'خرید آهن',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'string') {
      const t = value.trim();
      return t.length ? t : undefined;
    }
    return undefined;
  })
  q?: string;

  @ApiPropertyOptional({ enum: ['SELL', 'BUY'] })
  @IsOptional()
  @IsString()
  type?: 'SELL' | 'BUY';

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'فیلتر بر اساس دسته‌بندی',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    description: 'شناسه استان از سرویس موقعیت',
    example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
  })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({
    description: 'شناسه شهر از سرویس موقعیت',
    example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'حداقل قیمت',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'حداکثر قیمت',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'فقط آگهی‌های ویژه',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === true || value === 'true' || value === 1 || value === '1') return true;
    if (value === false || value === 'false' || value === 0 || value === '0') return false;
    return value;
  })
  isFeatured?: boolean;

  @ApiPropertyOptional({
    description: 'شماره صفحه (از 1 شروع می‌شود)',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'تعداد آیتم در هر صفحه',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'حداقل درصد تطابق برای نمایش نتایج (۰ تا ۱۰۰)',
    default: 0,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  minMatchPercent?: number = 0;
}