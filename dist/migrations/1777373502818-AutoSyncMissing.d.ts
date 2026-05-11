import { MigrationInterface, QueryRunner } from "typeorm";
export declare class AutoSyncMissing1777373502818 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
