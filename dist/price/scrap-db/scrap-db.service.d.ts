import { DataSource } from 'typeorm';
export declare class ScrapDbService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    query<T = any>(sql: string, params?: any[]): Promise<{
        rows: T[];
    }>;
}
