import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingPriceUnit1744649000000 implements MigrationInterface {
  name = 'AddListingPriceUnit1744649000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."listings_priceunit_enum" AS ENUM (
        'TOMAN_PER_KILOGRAM',
        'TOMAN_PER_TON',
        'DOLLAR_PER_TON',
        'EURO_PER_TON'
      );
    `);
    await queryRunner.query(`
      ALTER TABLE "listings"
      ADD "priceUnit" "public"."listings_priceunit_enum";
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN "priceUnit";
    `);
    await queryRunner.query(`
      DROP TYPE "public"."listings_priceunit_enum";
    `);
  }
}
