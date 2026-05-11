import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsEnum,
  IsBoolean,
  IsInt,
  Min,
  Max,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { SystemRole, UserType } from '../../../common/enums';
import { SortQueryDto } from '../../../common/dto/sort-query.dto';

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1') return true;
    if (v === 'false' || v === '0') return false;
  }
  return undefined;
}

export class AdminUserFiltersDto extends SortQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description:
      'Free-text search on first name, last name, and company name only (not phone; use `phone` for mobile)',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description:
      'Filter by first name, last name, or combined full name, or company name (ILIKE; not phone)',
    example: 'محمدی',
  })
  @IsOptional()
  @IsString()
  nameOrCompany?: string;

  @ApiPropertyOptional({
    description:
      'Mobile filter only (`ILIKE` substring; if the value is a valid Iranian mobile, also exact match on normalized `+989…`)',
    example: '09123456789',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ enum: UserType, description: 'User type filter' })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ enum: SystemRole, description: 'System role filter' })
  @IsOptional()
  @IsEnum(SystemRole)
  roleType?: SystemRole;

  @ApiPropertyOptional({ description: 'Account active flag: true | false' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => parseOptionalBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Banned flag: true | false' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => parseOptionalBoolean(value))
  @IsBoolean()
  isBanned?: boolean;
}
