import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';
import { CreateSubscriptionDto } from './create-subscription.dto';

export class PurchaseSubscriptionDto extends CreateSubscriptionDto {
  @ApiProperty({
    description:
      'Amount in smallest currency unit (non-negative integer as string)',
    example: '99000',
  })
  @IsString()
  @Matches(/^\d+$/)
  amount: string;
}
