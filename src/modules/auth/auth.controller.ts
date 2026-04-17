import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiOperation,
  ApiOkResponse,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import {
  LoginDto,
  RegisterDto,
  RefreshTokenDto,
  SendOtpDto,
  SendOtpSuccessDto,
  VerifyOtpDto,
  VerifyOtpExistingUserResponseDto,
  VerifyOtpNewUserResponseDto,
  CompleteProfileDto,
  CompleteProfileResponseDto,
  RefreshAccessResponseDto,
  AuthMeResponseDto,
} from './dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { SkipStandardResponse } from '../../common';
import { TempTokenAuthGuard } from './guards/temp-token-auth.guard';

@ApiExtraModels(VerifyOtpExistingUserResponseDto, VerifyOtpNewUserResponseDto)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Send login/register OTP via SMS' })
  @ApiOkResponse({ type: SendOtpSuccessDto })
  @ApiTooManyRequestsResponse({
    description: 'OTP was requested for this phone less than 60 seconds ago',
  })
  async sendOtp(@Body() sendOtpDto: SendOtpDto): Promise<SendOtpSuccessDto> {
    return this.authService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({ summary: 'Verify SMS OTP; issue tokens or temp registration JWT' })
  @ApiOkResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(VerifyOtpExistingUserResponseDto) },
        { $ref: getSchemaPath(VerifyOtpNewUserResponseDto) },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid phone, invalid or expired OTP',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many failed verification attempts for this OTP',
  })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  @Post('complete-profile')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @UseGuards(TempTokenAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Complete registration after OTP (requires tempToken from verify-otp)',
  })
  @ApiOkResponse({ type: CompleteProfileResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired tempToken' })
  async completeProfile(
    @Req() req: Request,
    @Body() dto: CompleteProfileDto,
  ): Promise<CompleteProfileResponseDto> {
    const reg = req.tempRegistration;
    if (!reg?.phone) {
      throw new UnauthorizedException();
    }
    return this.authService.completeProfile(dto, reg.phone);
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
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
}
