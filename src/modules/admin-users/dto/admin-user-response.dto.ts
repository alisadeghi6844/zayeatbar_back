import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  SystemRole,
  UserType,
  UserVerificationLevel,
} from '../../../common/enums';

export class AdminUserResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() phone: string;
  @ApiPropertyOptional({ nullable: true }) avatarFileId?: string | null;
  @ApiPropertyOptional({ nullable: true }) avatarPath?: string | null;
  @ApiPropertyOptional() email?: string;
  @ApiPropertyOptional() firstName?: string;
  @ApiPropertyOptional() lastName?: string;
  @ApiProperty({ enum: UserType }) userType: UserType;
  @ApiPropertyOptional() companyName?: string;
  @ApiPropertyOptional() companyNationalId?: string;
  @ApiPropertyOptional() role?: string;
  @ApiProperty() isVerified: boolean;
  @ApiProperty() isActive: boolean;
  @ApiProperty() isBanned: boolean;
  @ApiProperty({ enum: UserVerificationLevel }) verificationLevel: UserVerificationLevel;
  @ApiProperty({ enum: SystemRole }) systemRole: SystemRole;
  @ApiPropertyOptional() province?: string;
  @ApiPropertyOptional() city?: string;
  @ApiPropertyOptional({ nullable: true, maxLength: 2000 })
  description?: string | null;
  @ApiPropertyOptional() lastLoginAt?: Date;
  @ApiPropertyOptional() lastLoginIp?: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiPropertyOptional() deletedAt?: Date;
}

export class PaginatedUsersResponseDto {
  @ApiProperty({ type: [AdminUserResponseDto] }) data: AdminUserResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
