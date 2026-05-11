import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBusinessCategoryIdsToUser1700000000001 implements MigrationInterface {
  name = 'AddBusinessCategoryIdsToUser1700000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "users"
      ADD COLUMN IF NOT EXISTS "businessCategoryIds" jsonb
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE IF EXISTS "users"
      DROP COLUMN IF EXISTS "businessCategoryIds"
    `);
  }
}
