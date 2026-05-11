import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

/**
 * Optional query params for whitelist-based sorting ({@link applyAllowedQuerySort}).
 * Each HTTP handler documents which `sortBy` keys are valid for that route.
 */
export class SortQueryDto {
  @ApiPropertyOptional({
    description:
      'Field to sort by (must be in that endpoint’s allowed list). Use with sortOrder.',
    example: 'createdAt',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    return typeof value === 'string' ? value.trim() || undefined : undefined;
  })
  @IsString()
  @Matches(/^[a-zA-Z][a-zA-Z0-9_]*$/, {
    message: 'sortBy must be an alphanumeric identifier',
  })
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort direction when sortBy is sent; defaults to desc.',
    enum: ['asc', 'desc'],
    example: 'desc',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    return String(value).trim().toLowerCase();
  })
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}
