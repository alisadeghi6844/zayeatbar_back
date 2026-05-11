import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingPriceUnit1744649000000 implements MigrationInterface {
  name = 'AddListingPriceUnit1744649000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."listings_priceunit_enum" AS ENUM (
          'TOMAN_PER_KILOGRAM',
          'TOMAN_PER_TON',
          'DOLLAR_PER_TON',
          'EURO_PER_TON'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    await queryRunner.query(`
      ALTER TABLE "listings"
      ADD COLUMN IF NOT EXISTS "priceUnit" "public"."listings_priceunit_enum";
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN IF EXISTS "priceUnit";
    `);
    await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."listings_priceunit_enum";
    `);
  }
}
