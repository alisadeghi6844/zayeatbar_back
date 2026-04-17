import { ConfigService } from '@nestjs/config';
import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    private readonly configService;
    constructor(appService: AppService, configService: ConfigService);
    getHello(): string;
    getHealth(): {
        status: string;
        timestamp: string;
        port: number | undefined;
        environment: string | undefined;
    };
}
