"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingPriceUnitPerNumber1745040000000 = void 0;
class ListingPriceUnitPerNumber1745040000000 {
    constructor() {
        this.name = 'ListingPriceUnitPerNumber1745040000000';
    }
    async up(queryRunner) {
        const valueExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_enum
        WHERE enumtypid = (
          SELECT oid FROM pg_type WHERE typname = 'listings_priceunit_enum'
        )
        AND enumlabel = 'TOMAN_PER_NUMBER'
      )
    `);
        if (!valueExists[0].exists) {
            await queryRunner.query(`
        ALTER TYPE "public"."listings_priceunit_enum" 
        ADD VALUE 'TOMAN_PER_NUMBER'
      `);
            console.log('Added value TOMAN_PER_NUMBER to enum listings_priceunit_enum');
        }
        else {
            console.log('Value TOMAN_PER_NUMBER already exists in enum, skipping');
        }
    }
    async down(queryRunner) {
        console.log('Cannot remove enum value, manual intervention might be needed');
    }
}
exports.ListingPriceUnitPerNumber1745040000000 = ListingPriceUnitPerNumber1745040000000;
//# sourceMappingURL=1745040000000-ListingPriceUnitPerNumber.js.map