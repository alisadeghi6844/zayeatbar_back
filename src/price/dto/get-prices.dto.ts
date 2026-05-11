import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GetPricesDto {
  @ApiPropertyOptional({
    description: 'Search by product name (case-insensitive regex on upstream service).',
    example: 'میلگرد',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Direct product category ObjectId filter.',
    example: '6952cf56b3aec6535dc0fe9a',
  })
  @IsOptional()
  @IsString()
  category_id?: string;

  @ApiPropertyOptional({
    description: 'Lower bound for price record createdAt (ISO date).',
    example: '2025-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsString()
  from_date?: string;

  @ApiPropertyOptional({
    description: 'Upper bound for price record createdAt (ISO date).',
    example: '2025-12-31T23:59:59.999Z',
  })
  @IsOptional()
  @IsString()
  to_date?: string;

  @ApiPropertyOptional({
    description: 'Minimum price (preferred over price_from when both exist).',
    example: 20000,
  })
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_price?: number;

  @ApiPropertyOptional({
    description: 'Maximum price (preferred over price_to when both exist).',
    example: 35000,
  })
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  @IsOptional()
  @IsNumber()
  @Min(0)
  max_price?: number;

  @ApiPropertyOptional({
    description: 'Alias for min_price.',
    example: 15000,
  })
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  @IsOptional()
  @IsNumber()
  @Min(0)
  price_from?: number;

  @ApiPropertyOptional({
    description: 'Alias for max_price.',
    example: 30000,
  })
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  @IsOptional()
  @IsNumber()
  @Min(0)
  price_to?: number;

  @ApiPropertyOptional({
    description: 'Price filter mode.',
    enum: ['any', 'wholesale', 'retail'],
    default: 'any',
  })
  @IsOptional()
  @IsIn(['any', 'wholesale', 'retail'])
  price_type?: 'any' | 'wholesale' | 'retail';
}
