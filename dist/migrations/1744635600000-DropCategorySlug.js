"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DropCategorySlug1744635600000 = void 0;
class DropCategorySlug1744635600000 {
    constructor() {
        this.name = 'DropCategorySlug1744635600000';
    }
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE "categories" DROP CONSTRAINT IF EXISTS "UQ_9fcb0a95c3210f9f5f5f5f5f5f5"');
        await queryRunner.query('DROP INDEX IF EXISTS "IDX_9fcb0a95c3210f9f5f5f5f5f5f5"');
        await queryRunner.query('ALTER TABLE "categories" DROP COLUMN IF EXISTS "slug"');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE "categories" ADD "slug" character varying(150)');
        await queryRunner.query('ALTER TABLE "categories" ADD CONSTRAINT "UQ_categories_slug" UNIQUE ("slug")');
        await queryRunner.query('CREATE UNIQUE INDEX "IDX_categories_slug" ON "categories" ("slug")');
    }
}
exports.DropCategorySlug1744635600000 = DropCategorySlug1744635600000;
//# sourceMappingURL=1744635600000-DropCategorySlug.js.map