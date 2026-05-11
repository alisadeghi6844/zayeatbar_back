import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddUserVerificationLevel1745238000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
