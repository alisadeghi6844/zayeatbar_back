import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class PurchaseFeatureDto {
  @ApiPropertyOptional({
    description: 'Target listing when the feature is listing-scoped',
  })
  @IsOptional()
  @IsUUID()
  listingId?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  featureCode: string;

  @ApiProperty({
    description: 'Amount charged in smallest currency unit',
    example: '5000',
  })
  @IsString()
  @Matches(/^\d+$/)
  amount: string;

  @ApiPropertyOptional({ description: 'For BOOLEAN features' })
  @IsOptional()
  @IsBoolean()
  valueBoolean?: boolean;

  @ApiPropertyOptional({
    description: 'Credits purchased for COUNT features',
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  count?: number;

  @ApiPropertyOptional({ description: 'For DURATION features', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  durationDays?: number;
}
