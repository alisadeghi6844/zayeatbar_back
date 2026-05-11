import { MigrationInterface, QueryRunner } from 'typeorm';

export class BillingGlobalFreeAccess1745070000000 implements MigrationInterface {
  name = 'BillingGlobalFreeAccess1745070000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ایجاد جدول اگر وجود نداشت
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "billing_global_free_access_windows" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "startsAt" TIMESTAMP NOT NULL,
        "endsAt" TIMESTAMP NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "note" character varying(255),
        "appliesToSubscriptions" boolean NOT NULL DEFAULT true,
        "appliesToFeatures" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_billing_global_free_access_windows" PRIMARY KEY ("id")
      )
    `);

    // ایجاد ایندکس اگر وجود نداشت
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_billing_global_free_access_active_window"
      ON "billing_global_free_access_windows" ("isActive", "startsAt", "endsAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "billing_global_free_access_windows"`);
  }
}