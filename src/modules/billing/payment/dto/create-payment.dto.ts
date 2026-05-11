import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { PaymentStatus, PaymentType } from '../../../../common/enums';

export class CreatePaymentDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Defaults to authenticated user',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty({
    description: 'Amount in smallest currency unit',
    example: '1000',
  })
  @IsString()
  @Matches(/^\d+$/)
  amount: string;

  @ApiProperty({ enum: PaymentType })
  @IsEnum(PaymentType)
  type: PaymentType;

  @ApiPropertyOptional({
    description: 'Idempotency / correlation id (auto-generated if omitted)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9._:-]{1,128}$/)
  refId?: string;

  @ApiPropertyOptional({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;
}
