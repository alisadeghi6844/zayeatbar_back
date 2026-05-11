import { Controller, Post, Body, HttpCode, HttpStatus, Req } from '@nestjs/common';
import type { Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiServiceUnavailableResponse,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SendOtpDto, VerifyOtpDto, SendOtpSuccessDto, VerifyOtpResponseDto } from './dto';
import { SkipStandardResponse } from '../../common';
import { getClientIp, getClientUserAgent } from '../../common/utils/client-ip.util';

@ApiTags('Admin Auth')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({
    summary: 'ارسال OTP به شماره ادمین',
    description:
      'اگر شماره در سیستم وجود نداشته باشد یا ADMIN نباشد، خطای 401 برمی‌گردد. کد OTP از طریق SMS ارسال می‌شود.',
  })
  @ApiOkResponse({ type: SendOtpSuccessDto })
  @ApiUnauthorizedResponse({ description: 'شماره در سیستم وجود ندارد یا ادمین نیست' })
  @ApiBadRequestResponse({ description: 'فرمت شماره نامعتبر است' })
  @ApiTooManyRequestsResponse({
    description: 'درخواست OTP بیش از حد مجاز است (حداکثر 10 بار در 5 دقیقه)',
  })
  @ApiServiceUnavailableResponse({ description: 'خطا در ارسال SMS' })
  adminSendOtp(@Body() dto: SendOtpDto): Promise<SendOtpSuccessDto> {
    return this.authService.adminSendOtp(dto);
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @SkipStandardResponse()
  @ApiOperation({
    summary: 'تأیید OTP و دریافت توکن ادمین',
    description: 'کد OTP را تأیید می‌کند و در صورت صحت، accessToken و refreshToken صادر می‌کند.',
  })
  @ApiOkResponse({
    type: VerifyOtpResponseDto,
    description: 'توکن‌های دسترسی ادمین',
  })
  @ApiBadRequestResponse({ description: 'کد نامعتبر یا منقضی شده' })
  @ApiUnauthorizedResponse({ description: 'کاربر ادمین نیست' })
  @ApiTooManyRequestsResponse({ description: 'تلاش‌های ناموفق زیاد — OTP باطل شد' })
  adminVerifyOtp(
    @Body() dto: VerifyOtpDto,
    @Req() req: Request,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.authService.adminVerifyOtp(dto, {
      ip: getClientIp(req),
      userAgent: getClientUserAgent(req),
    });
  }
}
