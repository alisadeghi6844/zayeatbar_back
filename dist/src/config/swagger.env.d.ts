export interface SwaggerConfig {
    enabled: boolean;
    title: string;
    description: string;
    version: string;
    path: string;
}
export declare const swaggerConfig: () => {
    swagger: SwaggerConfig;
};
