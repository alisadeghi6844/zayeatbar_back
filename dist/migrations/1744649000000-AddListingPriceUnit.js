"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddListingPriceUnit1744649000000 = void 0;
class AddListingPriceUnit1744649000000 {
    constructor() {
        this.name = 'AddListingPriceUnit1744649000000';
    }
    async up(queryRunner) {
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
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN IF EXISTS "priceUnit";
    `);
        await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."listings_priceunit_enum";
    `);
    }
}
exports.AddListingPriceUnit1744649000000 = AddListingPriceUnit1744649000000;
//# sourceMappingURL=1744649000000-AddListingPriceUnit.js.map