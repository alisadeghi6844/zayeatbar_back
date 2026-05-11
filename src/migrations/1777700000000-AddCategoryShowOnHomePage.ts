import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoryShowOnHomePage1777700000000 implements MigrationInterface {
  name = 'AddCategoryShowOnHomePage1777700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "categories"
      ADD COLUMN IF NOT EXISTS "showOnHomePage" boolean NOT NULL DEFAULT false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "categories"
      DROP COLUMN IF EXISTS "showOnHomePage"
    `);
  }
}
