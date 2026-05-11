import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';

export class AdminUpdateSpecialBannerExpirationDto {
  @ApiProperty({ description: 'New endAt (must be between startAt and startAt+10d)' })
  @IsDateString()
  endAt: string;
}

