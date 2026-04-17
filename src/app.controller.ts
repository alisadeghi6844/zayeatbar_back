import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { ApiEndpoint, ApiSuccessResponse } from './common';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiEndpoint(
    'Get application status',
    'Returns the application status and basic information',
  )
  @ApiSuccessResponse('Application status retrieved successfully', String)
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiEndpoint('Health check', 'Returns the health status of the application')
  @ApiSuccessResponse('Health check completed successfully')
  getHealth() {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      port: this.configService.get<number>('app.port'),
      environment: this.configService.get<string>('app.nodeEnv'),
    };
  }
}
