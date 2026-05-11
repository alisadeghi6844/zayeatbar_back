import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsString, MaxLength } from 'class-validator';
import { BannerPosition } from '../../../../common/enums';

export class CreateBannerDto {
  @ApiProperty({ maxLength: 512 })
  @IsString()
  @MaxLength(512)
  image: string;

  @ApiProperty({ maxLength: 1024 })
  @IsString()
  @MaxLength(1024)
  link: string;

  @ApiProperty({ enum: BannerPosition })
  @IsEnum(BannerPosition)
  position: BannerPosition;

  @ApiProperty()
  @IsDateString()
  startAt: string;

  @ApiProperty()
  @IsDateString()
  endAt: string;
}
