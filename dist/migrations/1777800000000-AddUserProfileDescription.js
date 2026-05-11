"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserProfileDescription1777800000000 = void 0;
class AddUserProfileDescription1777800000000 {
    constructor() {
        this.name = 'AddUserProfileDescription1777800000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "description" text`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "description"`);
    }
}
exports.AddUserProfileDescription1777800000000 = AddUserProfileDescription1777800000000;
//# sourceMappingURL=1777800000000-AddUserProfileDescription.js.map