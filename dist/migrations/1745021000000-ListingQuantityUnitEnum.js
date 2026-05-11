"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingQuantityUnitEnum1745021000000 = void 0;
class ListingQuantityUnitEnum1745021000000 {
    constructor() {
        this.name = 'ListingQuantityUnitEnum1745021000000';
    }
    async up(queryRunner) {
        const enumExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_type 
        WHERE typname = 'listings_unit_enum'
      )
    `);
        if (!enumExists[0].exists) {
            await queryRunner.query(`
        CREATE TYPE "public"."listings_unit_enum" AS ENUM ('TON', 'KILOGRAM', 'NUMBER')
      `);
            console.log('Created enum: listings_unit_enum');
        }
        else {
            console.log('Enum listings_unit_enum already exists, skipping creation');
        }
        await queryRunner.query(`
      ALTER TABLE "listings"
      ALTER COLUMN "unit" DROP DEFAULT,
      ALTER COLUMN "unit" TYPE "public"."listings_unit_enum"
      USING (
        CASE
          WHEN UPPER(TRIM("unit"::text)) IN ('TON', 'T') THEN 'TON'::listings_unit_enum
          WHEN UPPER(TRIM("unit"::text)) IN ('KILOGRAM', 'KG') THEN 'KILOGRAM'::listings_unit_enum
          WHEN UPPER(TRIM("unit"::text)) IN ('NUMBER', 'COUNT', 'PIECE', 'UNIT') THEN 'NUMBER'::listings_unit_enum
          ELSE 'TON'::listings_unit_enum
        END
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings" 
      ALTER COLUMN "unit" TYPE character varying(30) 
      USING ("unit"::text)
    `);
        await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."listings_unit_enum"
    `);
    }
}
exports.ListingQuantityUnitEnum1745021000000 = ListingQuantityUnitEnum1745021000000;
//# sourceMappingURL=1745021000000-ListingQuantityUnitEnum.js.map