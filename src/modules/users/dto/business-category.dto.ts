import { ApiProperty } from '@nestjs/swagger';

export class BusinessCategoryDto {
  @ApiProperty({
    description: 'Business category ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Business category name',
    example: 'فروشگاه لباس',
  })
  name: string;
}
