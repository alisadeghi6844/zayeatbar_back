import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { SystemRole } from '../../../common/enums';

export class ChangeRoleDto {
  @ApiProperty({ enum: SystemRole, example: SystemRole.ADMIN })
  @IsEnum(SystemRole)
  roleType: SystemRole;
}
