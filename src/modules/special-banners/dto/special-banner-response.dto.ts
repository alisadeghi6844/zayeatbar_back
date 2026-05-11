import { ApiProperty } from '@nestjs/swagger';
import { StoredFileResponseDto } from '../../files/dto/stored-file-response.dto';
import { SpecialBannerStatus } from '../entities/special-banner.entity';

export class SpecialBannerResponseDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ format: 'uuid' }) userId: string;

  @ApiProperty() title: string;
  @ApiProperty() description: string;

  @ApiProperty({ enum: SpecialBannerStatus }) status: SpecialBannerStatus;
  @ApiProperty({ required: false, nullable: true }) rejectReason: string | null;

  @ApiProperty({ required: false, nullable: true }) startAt: Date | null;
  @ApiProperty({ required: false, nullable: true }) endAt: Date | null;
  @ApiProperty() isActive: boolean;

  @ApiProperty({ type: StoredFileResponseDto }) image: StoredFileResponseDto;

  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

