import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropCategorySlug1744635600000 implements MigrationInterface {
  name = 'DropCategorySlug1744635600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "categories" DROP CONSTRAINT IF EXISTS "UQ_9fcb0a95c3210f9f5f5f5f5f5f5"',
    );
    await queryRunner.query(
      'DROP INDEX IF EXISTS "IDX_9fcb0a95c3210f9f5f5f5f5f5f5"',
    );
    await queryRunner.query(
      'ALTER TABLE "categories" DROP COLUMN IF EXISTS "slug"',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "categories" ADD "slug" character varying(150)',
    );
    await queryRunner.query(
      'ALTER TABLE "categories" ADD CONSTRAINT "UQ_categories_slug" UNIQUE ("slug")',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX "IDX_categories_slug" ON "categories" ("slug")',
    );
  }
}
