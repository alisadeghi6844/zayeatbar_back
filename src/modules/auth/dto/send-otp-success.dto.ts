import { ApiProperty } from '@nestjs/swagger';

export class SendOtpSuccessDto {
  @ApiProperty({ example: true })
  success: true;
}
