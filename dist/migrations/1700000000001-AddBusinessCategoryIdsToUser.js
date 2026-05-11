"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddBusinessCategoryIdsToUser1700000000001 = void 0;
class AddBusinessCategoryIdsToUser1700000000001 {
    constructor() {
        this.name = 'AddBusinessCategoryIdsToUser1700000000001';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE IF EXISTS "users"
      ADD COLUMN IF NOT EXISTS "businessCategoryIds" jsonb
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE IF EXISTS "users"
      DROP COLUMN IF EXISTS "businessCategoryIds"
    `);
    }
}
exports.AddBusinessCategoryIdsToUser1700000000001 = AddBusinessCategoryIdsToUser1700000000001;
//# sourceMappingURL=1700000000001-AddBusinessCategoryIdsToUser.js.map