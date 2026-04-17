import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

function extractBearerToken(request: Request): string | undefined {
  const raw = request.headers.authorization;
  if (!raw || typeof raw !== 'string') {
    return undefined;
  }
  const [type, token] = raw.split(/\s+/);
  return type === 'Bearer' && token ? token : undefined;
}

async function verifyAndAttachUser(
  jwtService: JwtService,
  request: Request,
  token: string,
): Promise<void> {
  let payload: Record<string, unknown>;
  try {
    payload = await jwtService.verifyAsync<Record<string, unknown>>(token);
  } catch {
    throw new UnauthorizedException();
  }
  const sub = payload['sub'];
  if (typeof sub !== 'string' || !sub) {
    throw new UnauthorizedException();
  }
  request.user = { id: sub, ...payload };
}

/**
 * Requires a valid Bearer JWT; attaches decoded payload on `request.user` (`id` from `sub` plus all claims).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException();
    }
    await verifyAndAttachUser(this.jwtService, request, token);
    return true;
  }
}

/**
 * If there is no Bearer token, allows the request through (`request.user` unset).
 * If a token is present, it must be valid; otherwise throws {@link UnauthorizedException}.
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = extractBearerToken(request);
    if (!token) {
      return true;
    }
    await verifyAndAttachUser(this.jwtService, request, token);
    return true;
  }
}
