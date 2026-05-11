import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNewColumnToListings1777311501261 implements MigrationInterface {
    name = 'AddNewColumnToListings1777311501261'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."listings_unit_enum" RENAME TO "listings_unit_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."listings_unit_enum" AS ENUM('TON', 'KILOGRAM', 'NUMBER')`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" TYPE "public"."listings_unit_enum" USING "unit"::"text"::"public"."listings_unit_enum"`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" SET DEFAULT 'TON'`);
        await queryRunner.query(`DROP TYPE "public"."listings_unit_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."listings_unit_enum_old" AS ENUM('TON', 'KILOGRAM', 'NUMBER')`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" TYPE "public"."listings_unit_enum_old" USING "unit"::"text"::"public"."listings_unit_enum_old"`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" SET DEFAULT 'TON'`);
        await queryRunner.query(`DROP TYPE "public"."listings_unit_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."listings_unit_enum_old" RENAME TO "listings_unit_enum"`);
    }

}
