import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { BannerPosition } from '../../../../common/enums';

export class ActiveBannersQueryDto {
  @ApiProperty({ enum: BannerPosition })
  @IsEnum(BannerPosition)
  position: BannerPosition;
}
