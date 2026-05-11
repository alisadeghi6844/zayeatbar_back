import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { SpecialBannerStatus } from '../entities/special-banner.entity';

export class AdminSpecialBannersQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: SpecialBannerStatus })
  @IsOptional()
  @IsEnum(SpecialBannerStatus)
  status?: SpecialBannerStatus;

  @ApiPropertyOptional({ description: 'Filter by isActive flag' })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return value.toLowerCase() === 'true';
    return value;
  })
  @IsBoolean()
  isActive?: boolean;
}

