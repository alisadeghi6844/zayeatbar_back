import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  Length,
  Matches,
  IsEnum,
  IsBoolean,
  IsInt,
  Min,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AttributeType } from '../../../common/enums';

export class CreateAttributeOptionDto {
  @ApiProperty({ example: '8GB' })
  @IsString()
  @Length(1, 200)
  label: string;

  @ApiProperty({ example: '8gb' })
  @IsString()
  @Length(1, 200)
  value: string;
}

export class CreateAttributeDto {
  @ApiProperty({ example: 'RAM' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ example: 'ram', description: 'Unique key per category (snake_case)' })
  @IsString()
  @Matches(/^[a-z][a-z0-9_]*$/, { message: 'key must be snake_case' })
  @Length(1, 100)
  key: string;

  @ApiProperty({ enum: AttributeType })
  @IsEnum(AttributeType)
  type: AttributeType;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFilterable?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ type: [CreateAttributeOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAttributeOptionDto)
  options?: CreateAttributeOptionDto[];
}
