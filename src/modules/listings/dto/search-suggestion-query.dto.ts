import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Min, Max, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';

export class SearchSuggestionQueryDto {
  @ApiPropertyOptional({
    description: 'کلمه یا عبارت جستجو برای دریافت پیشنهادات',
    example: 'آهن',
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

  @ApiPropertyOptional({
    description: 'تعداد پیشنهادات (حداکثر ۱۰)',
    default: 10,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  @Max(10)
  limit?: number = 10;
}