import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropPriceSnapshotsTable1777500000000 implements MigrationInterface {
  name = 'DropPriceSnapshotsTable1777500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_price_snapshots_isLatest";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_price_snapshots_fetchedAt";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "public"."price_snapshots";`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Recreate minimal schema for rollback/dev.
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "public"."price_snapshots" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "fetchedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "payload" jsonb NOT NULL,
        "isLatest" boolean NOT NULL DEFAULT true,
        "source" character varying(50) NOT NULL DEFAULT 'scheduler',
        CONSTRAINT "PK_price_snapshots_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "public"."IDX_price_snapshots_fetchedAt"
      ON "public"."price_snapshots" ("fetchedAt");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "public"."IDX_price_snapshots_isLatest"
      ON "public"."price_snapshots" ("isLatest");
    `);
  }
}

