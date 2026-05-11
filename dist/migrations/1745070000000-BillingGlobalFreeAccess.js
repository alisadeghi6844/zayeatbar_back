"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingGlobalFreeAccess1745070000000 = void 0;
class BillingGlobalFreeAccess1745070000000 {
    constructor() {
        this.name = 'BillingGlobalFreeAccess1745070000000';
    }
    async up(queryRunner) {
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
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_billing_global_free_access_active_window"
      ON "billing_global_free_access_windows" ("isActive", "startsAt", "endsAt")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE IF EXISTS "billing_global_free_access_windows"`);
    }
}
exports.BillingGlobalFreeAccess1745070000000 = BillingGlobalFreeAccess1745070000000;
//# sourceMappingURL=1745070000000-BillingGlobalFreeAccess.js.map