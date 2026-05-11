import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class CreateContactMessages1777600000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
