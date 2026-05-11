"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshIranLocationReferences1778000000000 = void 0;
class RefreshIranLocationReferences1778000000000 {
    constructor() {
        this.name = 'RefreshIranLocationReferences1778000000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "province" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "city" DROP NOT NULL`);
        await queryRunner.query(`UPDATE "listings" SET "province" = NULL, "city" = NULL`);
        await queryRunner.query(`
      UPDATE "users"
      SET "province" = NULL, "city" = NULL
      WHERE "province" IS NOT NULL OR "city" IS NOT NULL
    `);
    }
    async down() {
    }
}
exports.RefreshIranLocationReferences1778000000000 = RefreshIranLocationReferences1778000000000;
//# sourceMappingURL=1778000000000-RefreshIranLocationReferences.js.map