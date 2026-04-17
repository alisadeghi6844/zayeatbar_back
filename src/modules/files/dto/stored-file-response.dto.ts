import { ApiProperty } from '@nestjs/swagger';

export class StoredFileResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() originalName: string;
  @ApiProperty() fileName: string;
  @ApiProperty() mimeType: string;
  @ApiProperty() size: number;
  @ApiProperty() diskPath: string;
  @ApiProperty() publicPath: string;
  @ApiProperty() bucket: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
