import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserVerificationLevel } from '../../../common/enums';
import { UserPublicResponseDto } from './user-public-response.dto';

/** Full public profile (`GET /users/:id/public`). Excludes sensitive fields (e.g. national code, email). */
export class UserPublicProfileResponseDto extends UserPublicResponseDto {
  @ApiPropertyOptional({
    description: 'شناسهٔ ملی شرکت — معمولاً فقط وقتی userType برابر COMPANY است',
    nullable: true,
  })
  companyNationalId?: string | null;

  @ApiPropertyOptional({
    description: 'سمت شخص در شرکت — معمولاً فقط برای userType شرکت',
    nullable: true,
  })
  role?: string | null;

  @ApiProperty({
    enum: UserVerificationLevel,
    description:
      'سطح احراز هویت حساب؛ برای نمایش اعتماد در پروفایل عمومی — با مدارک آپلودشده پیشرفت می‌کند',
  })
  verificationLevel: UserVerificationLevel;

  @ApiProperty({ description: 'زمان آخرین به‌روزرسانی رکورد کاربر' })
  updatedAt: Date;

  @ApiPropertyOptional({
    nullable: true,
    description: 'زمان آخرین ورود معتبر (UTC) — آی‌پی در API عمومی برنمی‌گردد',
  })
  lastLoginAt?: Date | null;
}
