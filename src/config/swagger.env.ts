export interface SwaggerConfig {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
}

export const swaggerConfig = (): { swagger: SwaggerConfig } => ({
  swagger: {
    enabled: process.env.SWAGGER_ENABLED !== 'false',
    title: process.env.SWAGGER_TITLE || 'ZayeatBar API',
    description:
      process.env.SWAGGER_DESCRIPTION ||
      'API documentation for ZayeatBar application',
    version: process.env.SWAGGER_VERSION || '1.0.0',
    path: process.env.SWAGGER_PATH || 'api/docs',
  },
});
