import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import {
  OTP_REGISTER_JWT_PURPOSE,
  type OtpRegisterJwtPayload,
} from '../auth.constants';

@Injectable()
export class TempTokenAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException('tempToken required');
    }
    try {
      const payload = await this.jwtService.verifyAsync<OtpRegisterJwtPayload>(
        token,
      );
      if (
        payload.purpose !== OTP_REGISTER_JWT_PURPOSE ||
        typeof payload.phone !== 'string' ||
        !payload.phone
      ) {
        throw new UnauthorizedException('Invalid temp token');
      }
      request.tempRegistration = { phone: payload.phone };
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Invalid or expired temp token');
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, t] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? t : undefined;
  }
}
