import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';

export class IdParamDto {
  @ApiProperty({
    description: 'Resource unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
    format: 'uuid',
  })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class NumericIdParamDto {
  @ApiProperty({
    description: 'Resource numeric identifier',
    example: 1,
    minimum: 1,
  })
  @IsNotEmpty()
  id: number;
}
