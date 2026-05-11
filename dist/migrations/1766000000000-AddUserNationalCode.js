"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserNationalCode1766000000000 = void 0;
class AddUserNationalCode1766000000000 {
    constructor() {
        this.name = 'AddUserNationalCode1766000000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "nationalCode" character varying(10)`);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_users_nationalCode_unique" ON "users" ("nationalCode") WHERE "nationalCode" IS NOT NULL`);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_nationalCode_unique"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "nationalCode"`);
    }
}
exports.AddUserNationalCode1766000000000 = AddUserNationalCode1766000000000;
//# sourceMappingURL=1766000000000-AddUserNationalCode.js.map