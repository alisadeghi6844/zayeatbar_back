"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddListingPriceUnit1744649000000 = void 0;
class AddListingPriceUnit1744649000000 {
    name = 'AddListingPriceUnit1744649000000';
    async up(queryRunner) {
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
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN "priceUnit";
    `);
        await queryRunner.query(`
      DROP TYPE "public"."listings_priceunit_enum";
    `);
    }
}
exports.AddListingPriceUnit1744649000000 = AddListingPriceUnit1744649000000;
//# sourceMappingURL=1744649000000-AddListingPriceUnit.js.map