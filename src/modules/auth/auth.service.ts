import {
  Injectable,
  Logger,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  HttpException,
  HttpStatus,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import { MoreThanOrEqual, Repository } from 'typeorm';
import {
  LoginDto,
  RefreshTokenDto,
  SendOtpDto,
  VerifyOtpDto,
  AuthMeResponseDto,
} from './dto';
import { Otp, RefreshToken, UserLoginLog } from './entities';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import {
  SystemRole,
  UserType,
  UserVerificationLevel,
} from '../../common/enums';
import { normalizeIranianMobile } from '../../common/utils/iranian-phone.util';

export type LoginClientContext = {
  ip?: string;
  userAgent?: string;
};
import { SmsService } from '../sms/sms.service';

const OTP_TTL_MS = 2 * 60_000;
const OTP_SEND_WINDOW_MS = 5 * 60_000;
const OTP_SEND_MAX_CALLS_PER_WINDOW = 10;
/** After this many wrong codes, OTP is invalidated (lockout on the next failed try when attempts > this). */
const OTP_MAX_FAILED_ATTEMPTS = 5;
const ADMIN_ACCESS_TOKEN_EXPIRES_IN = '1h';
const ADMIN_REFRESH_TOKEN_EXPIRES_IN = '1d';
type JwtExpiresIn = NonNullable<JwtSignOptions['expiresIn']>;

export type VerifyOtpResult =
  { accessToken: string; refreshToken: string };

export type LoginLogQuery = {
  page?: number;
  limit?: number;
};

export type LoginLogListResult = {
  data: UserLoginLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly userAccessTokenExpiresIn: JwtExpiresIn;
  private readonly userRefreshTokenExpiresIn: JwtExpiresIn;
  private readonly userRefreshTokenTtlMs: number;

  private otpLogLine(params: {
    scope: 'USER' | 'ADMIN';
    phone: string;
    code: string;
    expiresAt: Date;
  }): string {
    return `OTP|scope=${params.scope}|phone=${params.phone}|code=${params.code}|expiresAt=${params.expiresAt.toISOString()}`;
  }

  private async enforceOtpSendRateLimit(phone: string): Promise<void> {
    const windowStart = new Date(Date.now() - OTP_SEND_WINDOW_MS);
    const recentRequestsCount = await this.otpRepository.count({
      where: {
        phone,
        createdAt: MoreThanOrEqual(windowStart),
      },
    });

    if (recentRequestsCount >= OTP_SEND_MAX_CALLS_PER_WINDOW) {
      this.logger.warn(
        `OTP send blocked phone=${phone} reason=rate_limit windowMs=${OTP_SEND_WINDOW_MS} limit=${OTP_SEND_MAX_CALLS_PER_WINDOW}`,
      );
      throw new HttpException(
        'Too many OTP requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Otp)
    private readonly otpRepository: Repository<Otp>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(UserLoginLog)
    private readonly userLoginLogRepository: Repository<UserLoginLog>,
    private readonly smsService: SmsService,
    private readonly jwtService: JwtService,
  ) {
    this.userAccessTokenExpiresIn = this.getJwtExpiresIn(
      'JWT_ACCESS_EXPIRES_IN',
      '10d',
    );
    this.userRefreshTokenExpiresIn = this.getJwtExpiresIn(
      'JWT_REFRESH_EXPIRES_IN',
      '16d',
    );
    this.userRefreshTokenTtlMs = this.durationToMs(this.userRefreshTokenExpiresIn);
  }

  private getJwtExpiresIn(configKey: string, fallback: JwtExpiresIn): JwtExpiresIn {
    const value = this.configService.get<string>(configKey);
    return value?.trim() ? (value as JwtExpiresIn) : fallback;
  }

  private durationToMs(duration: JwtExpiresIn): number {
    if (typeof duration === 'number') {
      return duration * 1000;
    }

    const match = duration.trim().match(/^(\d+)([smhd])$/i);
    if (!match) return 16 * 24 * 60 * 60 * 1000;
    const value = Number(match[1]);
    const unit = match[2].toLowerCase();
    const unitMs: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return value * unitMs[unit];
  }

  /** Persists full login history + updates users.lastLoginAt / lastLoginIp (latest for admin UI). */
  private async recordLogin(
    userId: string,
    options: { ip?: string; userAgent?: string; scope: 'USER' | 'ADMIN' },
  ): Promise<void> {
    const now = new Date();
    const ip = options.ip ? options.ip.slice(0, 45) : null;
    const userAgent = options.userAgent ? options.userAgent.slice(0, 512) : null;
    await this.userLoginLogRepository.save(
      this.userLoginLogRepository.create({
        userId,
        loggedInAt: now,
        ip,
        userAgent,
        scope: options.scope,
      }),
    );
    await this.userRepository.update(
      { id: userId },
      { lastLoginAt: now, lastLoginIp: ip ?? undefined },
    );
  }

  async sendOtp(dto: SendOtpDto): Promise<{ success: true }> {
    const phone = normalizeIranianMobile(dto.phone);
    if (!phone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    this.logger.log(
      `OTP send requested phone=${phone} time=${new Date().toISOString()}`,
    );
    await this.enforceOtpSendRateLimit(phone);

    const code = String(randomInt(10_000, 100_000));
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);
    this.logger.log(
      this.otpLogLine({ scope: 'USER', phone, code, expiresAt }),
    );

    let newOtpId: string;
    await this.otpRepository.manager.transaction(async (trx) => {
      await trx.update(Otp, { phone, isUsed: false }, { isUsed: true });
      const saved = await trx.save(
        trx.create(Otp, {
          phone,
          code,
          expiresAt,
          isUsed: false,
          attempts: 0,
        }),
      );
      newOtpId = saved.id;
    });

    try {
      await this.smsService.sendOtp(phone, code);
    } catch {
      await this.otpRepository.delete(newOtpId!);
      throw new ServiceUnavailableException('SMS delivery failed');
    }

    return { success: true };
  }

  async verifyOtp(dto: VerifyOtpDto, client?: LoginClientContext): Promise<VerifyOtpResult> {
    const phone = normalizeIranianMobile(dto.phone);
    if (!phone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    const code = dto.code.trim();

    const otp = await this.otpRepository.findOne({
      where: { phone, isUsed: false },
      order: { createdAt: 'DESC' },
    });

    if (!otp) {
      this.logger.warn(
        `OTP verify failed phone=${phone} reason=no_active_otp time=${new Date().toISOString()}`,
      );
      throw new BadRequestException('Invalid OTP code');
    }

    const now = new Date();
    if (otp.expiresAt < now) {
      this.logger.warn(
        `OTP verify failed phone=${phone} reason=expired time=${new Date().toISOString()}`,
      );
      throw new BadRequestException('OTP has expired');
    }

    if (otp.code !== code) {
      await this.otpRepository.increment({ id: otp.id }, 'attempts', 1);
      const updated = await this.otpRepository.findOne({
        where: { id: otp.id },
      });
      const attempts = updated?.attempts ?? 0;
      this.logger.warn(
        `OTP verify failed phone=${phone} reason=wrong_code attempts=${attempts} time=${new Date().toISOString()}`,
      );
      if (attempts > OTP_MAX_FAILED_ATTEMPTS) {
        await this.otpRepository.update(otp.id, { isUsed: true });
        throw new HttpException(
          'Too many failed verification attempts. Request a new OTP.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new BadRequestException('Invalid OTP code');
    }

    await this.otpRepository.update(otp.id, { isUsed: true });

    let user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      user = await this.userRepository.save(
        this.userRepository.create({
          phone,
          firstName: dto.firstName,
          lastName: dto.lastName,
          province: dto.province,
          city: dto.city,
          userType: dto.userType ?? UserType.INDIVIDUAL,
          companyName: dto.companyName,
          role: dto.role,
          marketSide: dto.marketSide,
          verificationLevel: UserVerificationLevel.LEVEL_1_LOGGED_IN,
          isVerified: true,
        }),
      );
    }

    const tokens = await this.generateTokens(user.id);
    await this.recordLogin(user.id, {
      ip: client?.ip,
      userAgent: client?.userAgent,
      scope: 'USER',
    });
    return tokens;
  }

  async login(loginDto: LoginDto, client?: LoginClientContext) {
    const user = await this.userRepository.findOne({
      where: { phone: loginDto.phone },
      select: [
        'id',
        'phone',
        'password',
        'firstName',
        'lastName',
        'createdAt',
        'updatedAt',
      ],
    });
    if (
      !user?.password ||
      !(await bcrypt.compare(loginDto.password, user.password))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id);
    await this.recordLogin(user.id, {
      ip: client?.ip,
      userAgent: client?.userAgent,
      scope: 'USER',
    });
    return {
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      ...tokens,
    };
  }

  async refreshAccessToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<{ accessToken: string }> {
    const row = await this.refreshTokenRepository.findOne({
      where: { token: refreshTokenDto.refreshToken },
    });

    if (!row || row.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    let payload: { sub?: string };
    try {
      payload = await this.jwtService.verifyAsync<{ sub: string }>(
        refreshTokenDto.refreshToken,
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (typeof payload.sub !== 'string' || payload.sub !== row.userId) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepository.findOne({ where: { id: row.userId } });
    const role = user?.systemRole ?? SystemRole.USER;
    const isAdmin = role === SystemRole.ADMIN || role === SystemRole.SUPER_ADMIN;
    const accessToken = this.jwtService.sign(
      { sub: row.userId, systemRole: role },
      {
        expiresIn: isAdmin
          ? ADMIN_ACCESS_TOKEN_EXPIRES_IN
          : this.userAccessTokenExpiresIn,
      },
    );
    return { accessToken };
  }

  async logout(user: { id: string }) {
    await this.refreshTokenRepository.delete({ userId: user.id });
    return { message: 'Logged out successfully' };
  }

  async getMe(userId: string): Promise<AuthMeResponseDto> {
    const userProfile = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!userProfile) {
      throw new NotFoundException('User not found');
    }

    const hasFirstName =
      userProfile.firstName != null &&
      String(userProfile.firstName).trim().length > 0;
    const hasUserType = userProfile.userType != null;

    return {
      id: userProfile.id,
      phone: userProfile.phone,
      firstName: userProfile.firstName ?? null,
      lastName: userProfile.lastName ?? null,
      userType: userProfile.userType,
      isProfileComplete: hasFirstName && hasUserType,
      verificationLevel: userProfile.verificationLevel,
    };
  }

  async getProfile(user: { id: string }) {
    const userProfile = await this.userRepository.findOne({
      where: { id: user.id },
    });
    if (!userProfile) {
      throw new NotFoundException('User not found');
    }
    return {
      id: userProfile.id,
      phone: userProfile.phone,
      firstName: userProfile.firstName,
      lastName: userProfile.lastName,
    };
  }

  async getUserLoginLogs(
    userId: string,
    query: LoginLogQuery = {},
  ): Promise<LoginLogListResult> {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
    const skip = (page - 1) * limit;

    const [data, total] = await this.userLoginLogRepository.findAndCount({
      where: { userId },
      order: { loggedInAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  private async generateTokens(userId: string, scope: 'USER' | 'ADMIN' = 'USER') {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const payload = {
      sub: userId,
      systemRole: user?.systemRole ?? SystemRole.USER,
    };
    const isAdmin = scope === 'ADMIN';
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: isAdmin
        ? ADMIN_ACCESS_TOKEN_EXPIRES_IN
        : this.userAccessTokenExpiresIn,
    });
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: isAdmin
        ? ADMIN_REFRESH_TOKEN_EXPIRES_IN
        : this.userRefreshTokenExpiresIn,
    });

    await this.refreshTokenRepository.save(
      this.refreshTokenRepository.create({
        token: refreshToken,
        userId,
        expiresAt: new Date(
          Date.now() +
            (isAdmin
              ? 24 * 60 * 60 * 1000
              : this.userRefreshTokenTtlMs),
        ),
      }),
    );

    return { accessToken, refreshToken };
  }

  async adminSendOtp(dto: SendOtpDto): Promise<{ success: true }> {
    const phone = normalizeIranianMobile(dto.phone);
    if (!phone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    const admin = await this.userRepository.findOne({ where: { phone } });
    if (
      !admin ||
      (admin.systemRole !== SystemRole.ADMIN &&
        admin.systemRole !== SystemRole.SUPER_ADMIN)
    ) {
      throw new UnauthorizedException('No admin account found for this phone number');
    }

    this.logger.log(`[Admin OTP] send requested phone=${phone}`);
    await this.enforceOtpSendRateLimit(phone);

    const code = String(randomInt(10_000, 100_000));
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);
    this.logger.log(
      this.otpLogLine({ scope: 'ADMIN', phone, code, expiresAt }),
    );

    let newOtpId: string;
    await this.otpRepository.manager.transaction(async (trx) => {
      await trx.update(Otp, { phone, isUsed: false }, { isUsed: true });
      const saved = await trx.save(
        trx.create(Otp, { phone, code, expiresAt, isUsed: false, attempts: 0 }),
      );
      newOtpId = saved.id;
    });

    try {
      await this.smsService.sendOtp(phone, code);
    } catch {
      await this.otpRepository.delete(newOtpId!);
      throw new ServiceUnavailableException('SMS delivery failed');
    }

    return { success: true };
  }

  async adminVerifyOtp(
    dto: VerifyOtpDto,
    client?: LoginClientContext,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const phone = normalizeIranianMobile(dto.phone);
    if (!phone) {
      throw new BadRequestException('Invalid Iranian mobile number');
    }

    const code = dto.code.trim();

    const otp = await this.otpRepository.findOne({
      where: { phone, isUsed: false },
      order: { createdAt: 'DESC' },
    });

    if (!otp) {
      this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=no_active_otp`);
      throw new BadRequestException('Invalid OTP code');
    }

    if (otp.expiresAt < new Date()) {
      this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=expired`);
      throw new BadRequestException('OTP has expired');
    }

    if (otp.code !== code) {
      await this.otpRepository.increment({ id: otp.id }, 'attempts', 1);
      const updated = await this.otpRepository.findOne({ where: { id: otp.id } });
      const attempts = updated?.attempts ?? 0;
      this.logger.warn(`[Admin OTP] verify failed phone=${phone} reason=wrong_code attempts=${attempts}`);
      if (attempts > OTP_MAX_FAILED_ATTEMPTS) {
        await this.otpRepository.update(otp.id, { isUsed: true });
        throw new HttpException(
          'Too many failed verification attempts. Request a new OTP.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new BadRequestException('Invalid OTP code');
    }

    await this.otpRepository.update(otp.id, { isUsed: true });

    const admin = await this.userRepository.findOne({ where: { phone } });
    if (
      !admin ||
      (admin.systemRole !== SystemRole.ADMIN &&
        admin.systemRole !== SystemRole.SUPER_ADMIN)
    ) {
      throw new UnauthorizedException('Access denied');
    }

    this.logger.log(`[Admin OTP] login success phone=${phone}`);
    const tokens = await this.generateTokens(admin.id, 'ADMIN');
    await this.recordLogin(admin.id, {
      ip: client?.ip,
      userAgent: client?.userAgent,
      scope: 'ADMIN',
    });
    return tokens;
  }
}
