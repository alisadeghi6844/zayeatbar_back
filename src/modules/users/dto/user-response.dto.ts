import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserMarketSide, UserType } from '../../../common/enums';

export class UserResponseDto {
  @ApiProperty({
    description: 'User unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({ example: '+989123456789' })
  phone: string;

  @ApiPropertyOptional()
  avatarPath?: string;

  @ApiPropertyOptional({
    description: 'Avatar public URL/path (alias of avatarPath)',
  })
  avatar?: string;

  @ApiPropertyOptional()
  email?: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional()
  province?: string;

  @ApiPropertyOptional()
  city?: string;

  @ApiProperty({ enum: UserType })
  userType: UserType;

  @ApiPropertyOptional()
  companyName?: string;

  @ApiPropertyOptional()
  companyNationalId?: string;

  @ApiPropertyOptional()
  role?: string;

  @ApiPropertyOptional({ enum: UserMarketSide, nullable: true })
  marketSide?: UserMarketSide | null;

  @ApiProperty()
  isVerified: boolean;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  isBanned: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
