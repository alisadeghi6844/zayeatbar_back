import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  UseGuards,
  Req,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiOperation,
  ApiOkResponse,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import {
  LoginDto,
  RefreshTokenDto,
  SendOtpDto,
  SendOtpSuccessDto,
  VerifyOtpDto,
  VerifyOtpResponseDto,
  RefreshAccessResponseDto,
  AuthMeResponseDto,
  LoginLogsQueryDto,
  LoginLogsResponseDto,
} from './dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { SkipStandardResponse } from '../../common';
import { getClientIp, getClientUserAgent } from '../../common/utils/client-ip.util';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Send login/register OTP via SMS' })
  @ApiOkResponse({ type: SendOtpSuccessDto })
  @ApiTooManyRequestsResponse({
    description: 'Too many OTP requests for this phone (max 10 requests in 5 minutes)',
  })
  async sendOtp(@Body() sendOtpDto: SendOtpDto): Promise<SendOtpSuccessDto> {
    return this.authService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Verify SMS OTP; login existing user or auto-create user and login' })
  @ApiOkResponse({ type: VerifyOtpResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid phone, invalid or expired OTP',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many failed verification attempts for this OTP',
  })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto, @Req() req: Request) {
    return this.authService.verifyOtp(verifyOtpDto, {
      ip: getClientIp(req),
      userAgent: getClientUserAgent(req),
    });
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Req() req: Request) {
    return this.authService.login(loginDto, {
      ip: getClientIp(req),
      userAgent: getClientUserAgent(req),
    });
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Issue a new access token using a stored refresh token' })
  @ApiOkResponse({ type: RefreshAccessResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unknown, expired, or invalid refresh token' })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<RefreshAccessResponseDto> {
    return this.authService.refreshAccessToken(refreshTokenDto);
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  async logout(@Req() req: Request) {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.authService.logout(user);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current authenticated user (requires access token)' })
  @ApiOkResponse({ type: AuthMeResponseDto })
  @ApiUnauthorizedResponse()
  async getMe(@Req() req: Request): Promise<AuthMeResponseDto> {
    const user = req.user;
    if (!user?.id) {
      throw new UnauthorizedException();
    }
    return this.authService.getMe(user.id);
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Req() req: Request) {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.authService.getProfile(user);
  }

  @Get('login-logs')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current user login history (latest first)' })
  @ApiOkResponse({ type: LoginLogsResponseDto })
  @ApiUnauthorizedResponse()
  async getLoginLogs(
    @Req() req: Request,
    @Query() query: LoginLogsQueryDto,
  ): Promise<LoginLogsResponseDto> {
    const user = req.user;
    if (!user?.id) {
      throw new UnauthorizedException();
    }
    return this.authService.getUserLoginLogs(user.id, query);
  }
}
