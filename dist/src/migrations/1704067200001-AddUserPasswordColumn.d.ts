import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddUserPasswordColumn1704067200001 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
