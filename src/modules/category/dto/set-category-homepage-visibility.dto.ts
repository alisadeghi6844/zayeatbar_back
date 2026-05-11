import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class SetCategoryHomepageVisibilityDto {
  @ApiProperty({
    description: 'When true, category can be shown on homepage sections',
    example: true,
  })
  @IsBoolean()
  showOnHomePage: boolean;
}
