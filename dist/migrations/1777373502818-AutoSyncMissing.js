"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoSyncMissing1777373502818 = void 0;
class AutoSyncMissing1777373502818 {
    constructor() {
        this.name = 'AutoSyncMissing1777373502818';
    }
    async up(queryRunner) {
        await queryRunner.query(`ALTER TYPE "public"."listings_unit_enum" RENAME TO "listings_unit_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."listings_unit_enum" AS ENUM('TON', 'KILOGRAM', 'NUMBER')`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" TYPE "public"."listings_unit_enum" USING "unit"::"text"::"public"."listings_unit_enum"`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" SET DEFAULT 'TON'`);
        await queryRunner.query(`DROP TYPE "public"."listings_unit_enum_old"`);
    }
    async down(queryRunner) {
        await queryRunner.query(`CREATE TYPE "public"."listings_unit_enum_old" AS ENUM('TON', 'KILOGRAM', 'NUMBER')`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" TYPE "public"."listings_unit_enum_old" USING "unit"::"text"::"public"."listings_unit_enum_old"`);
        await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "unit" SET DEFAULT 'TON'`);
        await queryRunner.query(`DROP TYPE "public"."listings_unit_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."listings_unit_enum_old" RENAME TO "listings_unit_enum"`);
    }
}
exports.AutoSyncMissing1777373502818 = AutoSyncMissing1777373502818;
//# sourceMappingURL=1777373502818-AutoSyncMissing.js.map