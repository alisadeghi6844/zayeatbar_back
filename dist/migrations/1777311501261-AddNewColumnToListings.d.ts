import { MigrationInterface, QueryRunner } from "typeorm";
export declare class AddNewColumnToListings1777311501261 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
