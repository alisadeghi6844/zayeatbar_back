import { NestFactory, Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';
import { join } from 'path';
import * as express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter, ResponseInterceptor } from './common';
import { setupSwagger } from './config/swagger.config';
import { configureExpressTrustProxy } from './common/utils/client-ip.util';

const API_RATE_LIMIT_WINDOW_MS = 2 * 60_000;
const API_RATE_LIMIT_MAX_REQUESTS = 500;
const apiRateLimitStore = new Map<string, { count: number; resetAt: number }>();

function globalApiRateLimit(req: Request, res: Response, next: NextFunction): void {
  if (!req.path.startsWith('/api')) {
    next();
    return;
  }

  const now = Date.now();
  const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
  const entry = apiRateLimitStore.get(clientKey);

  if (!entry || entry.resetAt <= now) {
    apiRateLimitStore.set(clientKey, {
      count: 1,
      resetAt: now + API_RATE_LIMIT_WINDOW_MS,
    });
    return next();
  }

  entry.count += 1;
  if (entry.count > API_RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      statusCode: 429,
      message: 'Too many requests',
      error: 'Too Many Requests',
    });
    return;
  }

  next();
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of apiRateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      apiRateLimitStore.delete(key);
    }
  }
}, 30_000).unref();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureExpressTrustProxy(app.getHttpAdapter().getInstance());
  app.use(globalApiRateLimit);
  app.use(json({ limit: '400kb' }));
  app.use(urlencoded({ extended: true, limit: '400kb' }));
  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port') || 4000;

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));

  app.setGlobalPrefix('api');

  // Enable CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Setup Swagger documentation
  setupSwagger(app);

  await app.listen(port,'0.0.0.0');
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}
bootstrap();
