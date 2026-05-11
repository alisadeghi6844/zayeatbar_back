import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class AdminRefreshExpirationDto {
  @ApiPropertyOptional({
    description: 'تعداد روزهای جدید برای انقضا (پیش‌فرض: مقدار LISTING_EXPIRES_AFTER_DAYS از env)',
    example: 30,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  days?: number;
}