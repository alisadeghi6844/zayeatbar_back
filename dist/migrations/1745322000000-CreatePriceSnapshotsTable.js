"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreatePriceSnapshotsTable1745322000000 = void 0;
class CreatePriceSnapshotsTable1745322000000 {
    constructor() {
        this.name = 'CreatePriceSnapshotsTable1745322000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "price_snapshots" (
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
      CREATE INDEX IF NOT EXISTS "IDX_price_snapshots_fetchedAt"
      ON "price_snapshots" ("fetchedAt");
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_price_snapshots_isLatest"
      ON "price_snapshots" ("isLatest");
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_price_snapshots_isLatest";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_price_snapshots_fetchedAt";`);
        await queryRunner.query(`DROP TABLE IF EXISTS "price_snapshots";`);
    }
}
exports.CreatePriceSnapshotsTable1745322000000 = CreatePriceSnapshotsTable1745322000000;
//# sourceMappingURL=1745322000000-CreatePriceSnapshotsTable.js.map