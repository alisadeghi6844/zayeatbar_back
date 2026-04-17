import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddListingIsActive1745010000000 implements MigrationInterface {
  name = 'AddListingIsActive1745010000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "listings"
      ADD COLUMN IF NOT EXISTS "isActive" boolean NOT NULL DEFAULT true
    `);
    // Backfill window for already-approved listings (7 days from review / publish).
    await queryRunner.query(`
      UPDATE "listings"
      SET
        "publishedAt" = COALESCE("publishedAt", "reviewedAt"),
        "expiresAt" = COALESCE(
          "expiresAt",
          "reviewedAt" + INTERVAL '7 days'
        )
      WHERE "status" = 'APPROVED'
        AND "reviewedAt" IS NOT NULL
        AND "expiresAt" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "listings" DROP COLUMN IF EXISTS "isActive"`);
  }
}
