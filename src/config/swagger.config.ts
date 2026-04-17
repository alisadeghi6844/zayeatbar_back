import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export function setupSwagger(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const nodeEnv = configService.get<string>('app.nodeEnv');

  const config = new DocumentBuilder()
    .setTitle('ZayeatBar API')
    .setDescription(
      `
      ## ZayeatBar Restaurant Management API

    `,
    )
    .setVersion('1.0.0')
    .setContact(
      'ZayeatBar Team',
      'https://zayeatbar.com',
      'support@zayeatbar.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addTag('app', 'Application status and health check endpoints')
    .addTag('auth', 'Authentication and authorization endpoints')
    .addTag('users', 'User management endpoints')
    .addTag('restaurants', 'Restaurant management endpoints')
    .addTag('menus', 'Menu and food item management endpoints')
    .addTag('orders', 'Order management endpoints')
    .addTag('categories', 'Category management endpoints')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token (without Bearer prefix)',
        in: 'header',
      },
      'JWT-auth',
    )
    .addApiKey(
      {
        type: 'apiKey',
        name: 'X-API-Key',
        in: 'header',
        description: 'API Key for external integrations',
      },
      'API-Key',
    )
    .addServer('http://localhost:4000', 'Development server')
    .addServer('https://api.zayeatbar.com', 'Production server')
    .addServer('https://staging-api.zayeatbar.com', 'Staging server')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
    deepScanRoutes: true,
  });

  const swaggerOptions = {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      filter: true,
      showRequestHeaders: true,
      showCommonExtensions: true,
      tryItOutEnabled: true,
    },
    customSiteTitle: 'ZayeatBar API Documentation',
    customfavIcon: '/favicon.ico',
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info .title { 
        color: #3b82f6; 
        font-size: 2.5rem;
        font-weight: bold;
      }
      .swagger-ui .info .description { 
        font-size: 1.1rem; 
        line-height: 1.6;
      }
      .swagger-ui .scheme-container { 
        background: #f8fafc; 
        padding: 1rem; 
        border-radius: 8px; 
        margin: 1rem 0;
      }
      .swagger-ui .opblock.opblock-post { border-color: #10b981; }
      .swagger-ui .opblock.opblock-get { border-color: #3b82f6; }
      .swagger-ui .opblock.opblock-put { border-color: #f59e0b; }
      .swagger-ui .opblock.opblock-delete { border-color: #ef4444; }
      .swagger-ui .btn.authorize { 
        background-color: #3b82f6; 
        border-color: #3b82f6; 
      }
      .swagger-ui .btn.authorize:hover { 
        background-color: #2563eb; 
        border-color: #2563eb; 
      }
    `,
  };

  SwaggerModule.setup('api/docs', app, document, swaggerOptions);
  SwaggerModule.setup('api/docs-json', app, document);
}
