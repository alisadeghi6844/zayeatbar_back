"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllowAdminListingWithoutUser1777400000000 = void 0;
class AllowAdminListingWithoutUser1777400000000 {
    constructor() {
        this.name = 'AllowAdminListingWithoutUser1777400000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "contactPhone" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "companyName" character varying(200)`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "ownerId" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT IF EXISTS "FK_listings_ownerId_users"`);
        await queryRunner.query(`
      ALTER TABLE "listings"
      ADD CONSTRAINT "FK_listings_ownerId_users"
      FOREIGN KEY ("ownerId") REFERENCES "users"("id")
      ON DELETE SET NULL
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT IF EXISTS "FK_listings_ownerId_users"`);
        await queryRunner.query(`
      ALTER TABLE "listings"
      ADD CONSTRAINT "FK_listings_ownerId_users"
      FOREIGN KEY ("ownerId") REFERENCES "users"("id")
      ON DELETE CASCADE
    `);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "ownerId" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listings" DROP COLUMN IF EXISTS "companyName"`);
        await queryRunner.query(`ALTER TABLE "listings" DROP COLUMN IF EXISTS "contactPhone"`);
    }
}
exports.AllowAdminListingWithoutUser1777400000000 = AllowAdminListingWithoutUser1777400000000;
//# sourceMappingURL=1777400000000-AllowAdminListingWithoutUser.js.map