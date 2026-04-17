import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class ListingAttributeInputDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsUUID()
  attributeId: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @ValidateIf((o: ListingAttributeInputDto) => o.optionId !== null)
  @IsUUID()
  optionId?: string | null;

  @ApiPropertyOptional({ example: 'Some text', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  valueText?: string | null;

  @ApiPropertyOptional({ example: 12.5, nullable: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') return null;
    return Number(value);
  })
  @IsNumber()
  @Min(0)
  valueNumber?: number | null;

  @ApiPropertyOptional({ example: true, nullable: true })
  @IsOptional()
  @IsBoolean()
  valueBoolean?: boolean | null;

  @ApiPropertyOptional({
    description: 'Free JSON value (for advanced attributes)',
    nullable: true,
  })
  @IsOptional()
  @IsObject()
  valueJson?: Record<string, unknown> | null;
}

