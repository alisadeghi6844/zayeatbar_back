import { ApiProperty } from '@nestjs/swagger';

export class RefreshAccessResponseDto {
  @ApiProperty()
  accessToken: string;
}
