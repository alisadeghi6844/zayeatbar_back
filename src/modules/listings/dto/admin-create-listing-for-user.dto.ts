import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { IsIranianMobile } from '../../../common/validations/is-iranian-mobile.validator';
import { CreateListingDto } from './create-listing.dto';

/** Same fields as {@link CreateListingDto} plus target user lookup (`userId` or `phone`). */
export class AdminCreateListingForUserDto extends CreateListingDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'User id who will own this listing (required when phone is not provided)',
  })
  @ValidateIf((o: AdminCreateListingForUserDto) => !o.phone?.trim())
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({
    example: '09123456789',
    description: 'Iranian mobile number of listing owner (required when userId is not provided)',
  })
  @ValidateIf((o: AdminCreateListingForUserDto) => !o.userId?.trim())
  @IsNotEmpty()
  @IsString()
  @IsIranianMobile()
  phone?: string;

  @ApiPropertyOptional({
    example: 'شرکت بازیافت نمونه',
    description:
      'Company name (optional). When user is not selected/found, listing company defaults to the admin that created it.',
  })
  @ValidateIf((o: AdminCreateListingForUserDto) => !o.userId?.trim())
  @Transform(({ value }) => {
    if (value === undefined || value === null) return undefined;
    const trimmed = String(value).trim();
    return trimmed.length ? trimmed : undefined;
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @MaxLength(200)
  companyName?: string;
}
