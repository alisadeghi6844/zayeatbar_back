import type { Application, Request } from 'express';
export declare function configureExpressTrustProxy(expressApp: Application): void;
export declare function normalizeIpForStorage(ip: string): string;
export declare function getClientIp(req: Request): string | undefined;
export declare function getClientUserAgent(req: Request): string | undefined;
