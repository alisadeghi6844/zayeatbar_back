import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ListingPriceType,
  ListingPriceUnit,
  ListingQuantityUnit,
  ListingSort,
  ListingStatus,
  ListingType,
} from '../../../common/enums';
import { SortQueryDto } from '../../../common/dto/sort-query.dto';

export class ListingsQueryDto extends SortQueryDto {
  @ApiPropertyOptional({ enum: ListingType })
  @IsOptional()
  @IsEnum(ListingType)
  type?: ListingType;

  @ApiPropertyOptional({
    enum: ListingPriceType,
    description: 'Filter by price type (FIXED, NEGOTIABLE, BARTER).',
  })
  @IsOptional()
  @IsEnum(ListingPriceType)
  priceType?: ListingPriceType;

  @ApiPropertyOptional({ enum: ListingStatus })
  @IsOptional()
  @IsEnum(ListingStatus)
  status?: ListingStatus;

  @ApiPropertyOptional({
    description:
      'My listings only. true = منقضی‌شده (expiresAt گذشته). false = فعال: APPROVED + isActive=true + expiresAt در آینده. بدون پارامتر = همه.',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === true || value === 'true' || value === 1 || value === '1') return true;
    if (value === false || value === 'false' || value === 0 || value === '0') return false;
    return value;
  })
  @IsOptional()
  @IsBoolean()
  expired?: boolean;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Filter by category id (public list and my listings).',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Public catalog: filter by listing owner user id (`users.id`). Shows only APPROVED, active, non-expired listings for that user.',
  })
  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @ApiPropertyOptional({
    example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
    description: 'City id from location service',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
    description: 'Province id from location service',
  })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({
    description: 'Substring search on listing title (case-insensitive). Public, my listings, admin.',
    example: 'آهن',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'string') {
      const t = value.trim();
      return t.length ? t : undefined;
    }
    return undefined;
  })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  title?: string;

  @ApiPropertyOptional({
    description: 'جستجوی پیشرفته با رتبه‌بندی بر اساس تطابق (عنوان: ۵۰ امتیاز، توضیحات: ۳۰ امتیاز، دسته‌بندی: ۲۰ امتیاز)',
    example: 'خرید آهن',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'string') {
      const t = value.trim();
      return t.length ? t : undefined;
    }
    return undefined;
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  search?: string;

  @ApiPropertyOptional({
    description: 'حداقل درصد تطابق برای نمایش نتایج (۳۰ تا ۱۰۰) - فقط با search استفاده می‌شود',
    default: 30,
    minimum: 30,
    maximum: 100,
  })
  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(100)
  minMatchPercent?: number;

  @ApiPropertyOptional({
    enum: ListingQuantityUnit,
    description: 'Public & admin: filter by quantity unit (TON, KILOGRAM, NUMBER).',
  })
  @IsOptional()
  @IsEnum(ListingQuantityUnit)
  unit?: ListingQuantityUnit;

  @ApiPropertyOptional({
    enum: ListingPriceUnit,
    description:
      'Public & admin: filter by price unit. Includes per-number units TOMAN_PER_NUMBER, DOLLAR_PER_NUMBER, EURO_PER_NUMBER when quantity unit is NUMBER.',
  })
  @IsOptional()
  @IsEnum(ListingPriceUnit)
  priceUnit?: ListingPriceUnit;

  @ApiPropertyOptional({
    example: 'IRR',
    description: 'Public & admin: exact match on listing currency.',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'string') {
      const t = value.trim();
      return t.length ? t : undefined;
    }
    return undefined;
  })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  currency?: string;

  @ApiPropertyOptional({
    description: 'Public & admin: only featured listings (isFeatured = true).',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === true || value === 'true' || value === 1 || value === '1') return true;
    if (value === false || value === 'false' || value === 0 || value === '0') return false;
    return value;
  })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by homepage visibility flag (showOnHomePage).',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === true || value === 'true' || value === 1 || value === '1') return true;
    if (value === false || value === 'false' || value === 0 || value === '0') return false;
    return value;
  })
  @IsOptional()
  @IsBoolean()
  showOnHomePage?: boolean;

  @ApiPropertyOptional({
    example: 1000000,
    description:
      'Public & admin: minimum priceAmount (listings with a numeric price only; null amounts excluded).',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({
    example: 50000000,
    description:
      'Public & admin: maximum priceAmount (listings with a numeric price only; null amounts excluded).',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    example: '2026-04-01',
    description:
      'Admin list: inclusive lower bound on listing createdAt (ISO date or datetime).',
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiPropertyOptional({
    example: '2026-04-17',
    description:
      'Admin list: inclusive upper bound on listing createdAt (end of that calendar day if date-only).',
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    enum: ListingSort,
    description:
      'Legacy sort preset (used when sortBy is omitted): NEWEST (default), OLDEST, PRICE_DESC, PRICE_ASC. If sortBy is set, sortBy/sortOrder take precedence.',
  })
  @IsOptional()
  @IsEnum(ListingSort)
  sort?: ListingSort;
}
