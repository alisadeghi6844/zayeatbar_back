import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingShowOnHomePage1745080000000 implements MigrationInterface {
  name = 'AddListingShowOnHomePage1745080000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listings"
      ADD COLUMN IF NOT EXISTS "showOnHomePage" boolean NOT NULL DEFAULT false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listings"
      DROP COLUMN IF EXISTS "showOnHomePage"
    `);
  }
}
