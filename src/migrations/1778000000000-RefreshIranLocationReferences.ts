import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replaces legacy deterministic location UUIDs (old provinces/cities seed).
 * Users may clear stored province/city; listings become nullable until owners set location again.
 */
export class RefreshIranLocationReferences1778000000000 implements MigrationInterface {
  name = 'RefreshIranLocationReferences1778000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "province" DROP NOT NULL`);
    await queryRunner.query(`ALTER TABLE "listings" ALTER COLUMN "city" DROP NOT NULL`);
    await queryRunner.query(`UPDATE "listings" SET "province" = NULL, "city" = NULL`);
    await queryRunner.query(`
      UPDATE "users"
      SET "province" = NULL, "city" = NULL
      WHERE "province" IS NOT NULL OR "city" IS NOT NULL
    `);
  }

  public async down(): Promise<void> {
    // Irreversible: previous id values cannot be recovered from the new seed format.
  }
}
