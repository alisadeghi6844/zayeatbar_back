"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddCategoryShowOnHomePage1777700000000 = void 0;
class AddCategoryShowOnHomePage1777700000000 {
    constructor() {
        this.name = 'AddCategoryShowOnHomePage1777700000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "categories"
      ADD COLUMN IF NOT EXISTS "showOnHomePage" boolean NOT NULL DEFAULT false
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "categories"
      DROP COLUMN IF EXISTS "showOnHomePage"
    `);
    }
}
exports.AddCategoryShowOnHomePage1777700000000 = AddCategoryShowOnHomePage1777700000000;
//# sourceMappingURL=1777700000000-AddCategoryShowOnHomePage.js.map