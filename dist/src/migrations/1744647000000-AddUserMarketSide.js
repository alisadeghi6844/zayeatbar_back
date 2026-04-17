"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserMarketSide1744647000000 = void 0;
class AddUserMarketSide1744647000000 {
    name = 'AddUserMarketSide1744647000000';
    async up(queryRunner) {
        await queryRunner.query(`CREATE TYPE "public"."users_marketside_enum" AS ENUM('BUYER', 'SELLER', 'BOTH')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "marketSide" "public"."users_marketside_enum"`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "marketSide"`);
        await queryRunner.query(`DROP TYPE "public"."users_marketside_enum"`);
    }
}
exports.AddUserMarketSide1744647000000 = AddUserMarketSide1744647000000;
//# sourceMappingURL=1744647000000-AddUserMarketSide.js.map