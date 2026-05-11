"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddNewColumnToListings1777311501261 = void 0;
class AddNewColumnToListings1777311501261 {
    constructor() {
        this.name = 'AddNewColumnToListings1777311501261';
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
exports.AddNewColumnToListings1777311501261 = AddNewColumnToListings1777311501261;
//# sourceMappingURL=1777311501261-AddNewColumnToListings.js.map