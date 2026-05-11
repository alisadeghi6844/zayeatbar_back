import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ScrapDbService {
  constructor(private readonly dataSource: DataSource) {}

  async query<T = any>(sql: string, params: any[] = []): Promise<{ rows: T[] }> {
    const rows = await this.dataSource.query(sql, params);
    return { rows: rows as T[] };
  }
}

