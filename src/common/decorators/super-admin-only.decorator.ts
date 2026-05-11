import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse } from '@nestjs/swagger';
import { AuthGuard } from '../guards/auth.guard';
import { SuperAdminGuard } from '../guards/super-admin.guard';

export const SuperAdminOnly = () =>
  applyDecorators(
    UseGuards(AuthGuard, SuperAdminGuard),
    ApiBearerAuth(),
    ApiForbiddenResponse({ description: 'Super admin access required' }),
  );
