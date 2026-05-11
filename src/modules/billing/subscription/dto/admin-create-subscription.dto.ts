import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { CreateSubscriptionDto } from './create-subscription.dto';

export class AdminCreateSubscriptionDto extends CreateSubscriptionDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId: string;
}
