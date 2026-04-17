import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpExistingUserResponseDto {
  @ApiProperty({ example: false })
  isNewUser: false;

  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;
}

export class VerifyOtpNewUserResponseDto {
  @ApiProperty({ example: true })
  isNewUser: true;

  @ApiProperty({
    description: 'Short-lived JWT carrying verified phone for completing registration',
  })
  tempToken: string;
}
