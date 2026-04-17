import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class AdminRejectListingDto {
  @ApiProperty({ example: 'تصاویر ارسالی مرتبط با عنوان آگهی نیست.' })
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  reason: string;
}
