import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class CreateSpecialBanners1777900000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
    private safeCreateEnum;
    private safeCreateTable;
    private safeCreateIndex;
}
