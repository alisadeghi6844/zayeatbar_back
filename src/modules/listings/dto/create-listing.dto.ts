import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateNested,
  ValidateIf,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ListingPriceType,
  ListingPriceUnit,
  ListingQuantityUnit,
  ListingType,
} from '../../../common/enums';
import { plainToInstance, Type } from 'class-transformer';
import { ListingAttributeInputDto } from './listing-attribute-input.dto';

export class CreateListingDto {
  @ApiProperty({ example: 'خرید ضایعات آهن' })
  @IsString()
  @MaxLength(180)
  title: string;

  @ApiProperty({ enum: ListingType, example: ListingType.BUY })
  @IsEnum(ListingType)
  type: ListingType;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 15.5 })
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({
    enum: ListingQuantityUnit,
    example: ListingQuantityUnit.TON,
    description: 'TON=تن، KILOGRAM=کیلوگرم، NUMBER=عدد',
  })
  @IsEnum(ListingQuantityUnit)
  unit: ListingQuantityUnit;

  @ApiPropertyOptional({ example: 'تحویل در محل' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: '5a3f91f0-44d4-4f66-a39b-e1eb0a2b997f',
    description: 'Province id from location service',
  })
  @IsString()
  @IsNotEmpty()
  province: string;

  @ApiProperty({
    example: '070d0f4a-6f59-4ebf-8c2e-308f26436778',
    description: 'City id from location service',
  })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ enum: ListingPriceType, example: ListingPriceType.NEGOTIABLE })
  @IsEnum(ListingPriceType)
  priceType: ListingPriceType;

  @ApiPropertyOptional({ example: 8500000, nullable: true })
  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') return null;
    return Number(value);
  })
  @ValidateIf((o) => o.priceType === ListingPriceType.FIXED || o.priceAmount !== undefined)
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  priceAmount?: number | null;

  @ApiPropertyOptional({
    enum: ListingPriceUnit,
    example: ListingPriceUnit.TOMAN_PER_KILOGRAM,
    nullable: true,
    description:
      'When priceType is FIXED: must match `unit` — KILOGRAM → TOMAN_PER_KILOGRAM; TON → TOMAN_PER_TON | DOLLAR_PER_TON | EURO_PER_TON; NUMBER → TOMAN_PER_NUMBER | DOLLAR_PER_NUMBER | EURO_PER_NUMBER.',
  })
  @ValidateIf((o) => o.priceType === ListingPriceType.FIXED || o.priceUnit !== undefined)
  @IsNotEmpty()
  @IsEnum(ListingPriceUnit)
  priceUnit?: ListingPriceUnit | null;

  @ApiPropertyOptional({ example: 'IRR', default: 'IRR' })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  currency?: string;

  @ApiPropertyOptional({
    description: 'When false, listing is hidden from public feeds (owner can toggle via update)',
    default: true,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === true || value === 'true' || value === 1 || value === '1') return true;
    if (value === false || value === 'false' || value === 0 || value === '0') return false;
    return value;
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    type: [ListingAttributeInputDto],
    description: 'Listing dynamic attributes for the selected category',
  })
  @Transform(({ value }) => {
    const toDtoArray = (input: unknown) =>
      plainToInstance(ListingAttributeInputDto, input as object[]);

    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? toDtoArray(parsed) : parsed;
      } catch {
        return value;
      }
    }
    if (Array.isArray(value)) {
      return toDtoArray(value);
    }
    return value;
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ListingAttributeInputDto)
  attributes?: ListingAttributeInputDto[];

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    isArray: true,
    description: 'Listing images (multipart/form-data). First file is primary image.',
  })
  @IsOptional()
  images?: unknown[];
}
