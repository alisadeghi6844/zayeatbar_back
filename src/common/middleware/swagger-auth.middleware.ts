import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SwaggerAuthMiddleware implements NestMiddleware {
  constructor(private configService: ConfigService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const nodeEnv = this.configService.get<string>('app.nodeEnv');

    // در محیط production، احراز هویت ساده برای swagger
    if (nodeEnv === 'production') {
      const auth = req.headers.authorization;

      if (!auth) {
        res.setHeader(
          'WWW-Authenticate',
          'Basic realm="Swagger Documentation"',
        );
        res.status(401).send('Authentication required');
        return;
      }

      const credentials = Buffer.from(auth.split(' ')[1], 'base64')
        .toString()
        .split(':');
      const username = credentials[0];
      const password = credentials[1];

      // اینجا می‌تونید username/password رو از env بخونید
      const swaggerUser = this.configService.get<string>(
        'swagger.username',
        'admin',
      );
      const swaggerPass = this.configService.get<string>(
        'swagger.password',
        'admin123',
      );

      if (username !== swaggerUser || password !== swaggerPass) {
        res.status(401).send('Invalid credentials');
        return;
      }
    }

    next();
  }
}
