import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdminBillingCatalog1745060000000 implements MigrationInterface {
  name = 'AdminBillingCatalog1745060000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ایجاد ایمن enumها با DO block
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'billing_discount_type_enum') THEN
          CREATE TYPE "billing_discount_type_enum" AS ENUM('PERCENT', 'FIXED');
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'billing_discount_target_enum') THEN
          CREATE TYPE "billing_discount_target_enum" AS ENUM('ALL', 'SUBSCRIPTION', 'FEATURE');
        END IF;
      END
      $$;
    `);

    // ایجاد جدول subscription_plans
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "subscription_plans" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "code" character varying(64) NOT NULL,
        "name" character varying(255) NOT NULL,
        "type" "billing_subscription_type_enum" NOT NULL,
        "durationDays" integer NOT NULL,
        "priceAmount" bigint NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_subscription_plans" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_subscription_plans_code" UNIQUE ("code")
      )
    `);

    // ایجاد ایندکس برای subscription_plans
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_subscription_plans_type_active"
      ON "subscription_plans" ("type", "isActive")
    `);

    // ایجاد جدول feature_plans
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "feature_plans" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "code" character varying(64) NOT NULL,
        "name" character varying(255) NOT NULL,
        "featureId" uuid NOT NULL,
        "valueType" "billing_feature_value_type_enum" NOT NULL,
        "grantValueBoolean" boolean,
        "grantCount" integer,
        "grantDurationDays" integer,
        "priceAmount" bigint NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_feature_plans" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_feature_plans_code" UNIQUE ("code"),
        CONSTRAINT "FK_feature_plans_featureId" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس برای feature_plans
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_feature_plans_feature_active"
      ON "feature_plans" ("featureId", "isActive")
    `);

    // ایجاد جدول discount_codes
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "discount_codes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "code" character varying(64) NOT NULL,
        "name" character varying(255) NOT NULL,
        "type" "billing_discount_type_enum" NOT NULL,
        "value" integer NOT NULL,
        "target" "billing_discount_target_enum" NOT NULL,
        "startsAt" TIMESTAMP,
        "endsAt" TIMESTAMP,
        "maxTotalUses" integer,
        "maxUsesPerUser" integer,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_discount_codes" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_discount_codes_code" UNIQUE ("code")
      )
    `);

    // ایجاد ایندکس برای discount_codes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_discount_codes_target_active"
      ON "discount_codes" ("target", "isActive")
    `);

    // ایجاد جدول user_discount_codes
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "user_discount_codes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "discountCodeId" uuid NOT NULL,
        "assignedAt" TIMESTAMP,
        "useCount" integer NOT NULL DEFAULT 0,
        "isActive" boolean NOT NULL DEFAULT true,
        "note" character varying(255),
        CONSTRAINT "PK_user_discount_codes" PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_discount_codes_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_discount_codes_discountCodeId" FOREIGN KEY ("discountCodeId") REFERENCES "discount_codes"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس برای user_discount_codes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_discount_codes_user_discount"
      ON "user_discount_codes" ("userId", "discountCodeId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // حذف جداول با بررسی وجود
    await queryRunner.query(`DROP TABLE IF EXISTS "user_discount_codes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "discount_codes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "feature_plans"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "subscription_plans"`);
    
    // حذف enumها با بررسی وجود
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_discount_target_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_discount_type_enum"`);
  }
}