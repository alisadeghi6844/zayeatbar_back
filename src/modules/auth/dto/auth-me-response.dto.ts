import { ApiProperty } from '@nestjs/swagger';
import { UserType, UserVerificationLevel } from '../../../common/enums';

export class AuthMeResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  phone: string;

  @ApiProperty({ required: false, nullable: true })
  firstName?: string | null;

  @ApiProperty({ required: false, nullable: true })
  lastName?: string | null;

  @ApiProperty({ enum: UserType })
  userType: UserType;

  @ApiProperty({
    description:
      'True when both firstName and userType exist (non-empty firstName, userType present)',
    example: true,
  })
  isProfileComplete: boolean;

  @ApiProperty({ enum: UserVerificationLevel })
  verificationLevel: UserVerificationLevel;
}
