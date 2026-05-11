"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddListingShowOnHomePage1745080000000 = void 0;
class AddListingShowOnHomePage1745080000000 {
    constructor() {
        this.name = 'AddListingShowOnHomePage1745080000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings"
      ADD COLUMN IF NOT EXISTS "showOnHomePage" boolean NOT NULL DEFAULT false
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN IF EXISTS "showOnHomePage"
    `);
    }
}
exports.AddListingShowOnHomePage1745080000000 = AddListingShowOnHomePage1745080000000;
//# sourceMappingURL=1745080000000-AddListingShowOnHomePage.js.map