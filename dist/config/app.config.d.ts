declare const _default: (() => {
    port: number;
    nodeEnv: string;
    jwtSecret: string;
    jwtAccessExpiresIn: string;
    jwtRefreshExpiresIn: string;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    port: number;
    nodeEnv: string;
    jwtSecret: string;
    jwtAccessExpiresIn: string;
    jwtRefreshExpiresIn: string;
}>;
export default _default;
