import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { SystemRole } from '../enums';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!request.user?.id) {
      throw new UnauthorizedException();
    }
    const role = request.user.systemRole;
    if (role !== SystemRole.ADMIN && role !== SystemRole.SUPER_ADMIN) {
      throw new ForbiddenException('Admin access required');
    }
    return true;
  }
}
