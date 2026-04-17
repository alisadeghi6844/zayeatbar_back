import { ApiProperty } from '@nestjs/swagger';

export class CompleteProfileResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;
}
