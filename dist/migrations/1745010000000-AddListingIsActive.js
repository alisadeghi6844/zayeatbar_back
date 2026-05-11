"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddListingIsActive1745010000000 = void 0;
class AddListingIsActive1745010000000 {
    constructor() {
        this.name = 'AddListingIsActive1745010000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings"
      ADD COLUMN IF NOT EXISTS "isActive" boolean NOT NULL DEFAULT true
    `);
        await queryRunner.query(`
      UPDATE "listings"
      SET
        "publishedAt" = COALESCE("publishedAt", "reviewedAt"),
        "expiresAt" = COALESCE(
          "expiresAt",
          "reviewedAt" + INTERVAL '7 days'
        )
      WHERE "status" = 'APPROVED'
        AND "reviewedAt" IS NOT NULL
        AND "expiresAt" IS NULL
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "listings" DROP COLUMN IF EXISTS "isActive"`);
    }
}
exports.AddListingIsActive1745010000000 = AddListingIsActive1745010000000;
//# sourceMappingURL=1745010000000-AddListingIsActive.js.map