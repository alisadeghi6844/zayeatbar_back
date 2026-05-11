import { MigrationInterface, QueryRunner } from 'typeorm';

export class BillingCore1745050000000 implements MigrationInterface {
  name = 'BillingCore1745050000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ایجاد ایمن همه enumها
    await this.safeCreateEnum(queryRunner, 'billing_subscription_type_enum', ['LISTING', 'TRADING']);
    await this.safeCreateEnum(queryRunner, 'billing_feature_value_type_enum', ['BOOLEAN', 'COUNT', 'DURATION']);
    await this.safeCreateEnum(queryRunner, 'billing_payment_type_enum', ['SUBSCRIPTION', 'FEATURE', 'BANNER']);
    await this.safeCreateEnum(queryRunner, 'billing_payment_status_enum', ['SUCCESS', 'FAILED', 'PENDING']);
    await this.safeCreateEnum(queryRunner, 'billing_banner_position_enum', ['HOME_TOP', 'CATEGORY', 'SIDEBAR']);

    // ایجاد جدول features
    await this.safeCreateTable(queryRunner, 'features', `
      CREATE TABLE "features" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "code" character varying(64) NOT NULL,
        "name" character varying(255) NOT NULL,
        "valueType" "billing_feature_value_type_enum" NOT NULL,
        CONSTRAINT "PK_features" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_features_code" UNIQUE ("code")
      )
    `);

    // ایجاد جدول user_subscriptions
    await this.safeCreateTable(queryRunner, 'user_subscriptions', `
      CREATE TABLE "user_subscriptions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "type" "billing_subscription_type_enum" NOT NULL,
        "startAt" TIMESTAMP NOT NULL,
        "endAt" TIMESTAMP NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_user_subscriptions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_subscriptions_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس برای user_subscriptions
    await this.safeCreateIndex(queryRunner, 'IDX_user_subscriptions_user_type_active', `
      CREATE INDEX IF NOT EXISTS "IDX_user_subscriptions_user_type_active"
      ON "user_subscriptions" ("userId", "type", "isActive")
    `);

    // ایجاد جدول user_features
    await this.safeCreateTable(queryRunner, 'user_features', `
      CREATE TABLE "user_features" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "featureId" uuid NOT NULL,
        "listingId" uuid,
        "valueBoolean" boolean,
        "remainingCount" integer,
        "startAt" TIMESTAMP,
        "endAt" TIMESTAMP,
        CONSTRAINT "PK_user_features" PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_features_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_features_featureId" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_features_listingId" FOREIGN KEY ("listingId") REFERENCES "listings"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس‌های user_features
    await this.safeCreateIndex(queryRunner, 'IDX_user_features_user_feature', `
      CREATE INDEX IF NOT EXISTS "IDX_user_features_user_feature" ON "user_features" ("userId", "featureId")
    `);
    await this.safeCreateIndex(queryRunner, 'IDX_user_features_listing', `
      CREATE INDEX IF NOT EXISTS "IDX_user_features_listing" ON "user_features" ("listingId")
    `);

    // ایجاد جدول payments
    await this.safeCreateTable(queryRunner, 'payments', `
      CREATE TABLE "payments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "amount" bigint NOT NULL,
        "type" "billing_payment_type_enum" NOT NULL,
        "status" "billing_payment_status_enum" NOT NULL DEFAULT 'PENDING'::"billing_payment_status_enum",
        "refId" character varying(128) NOT NULL,
        CONSTRAINT "PK_payments" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_payments_refId" UNIQUE ("refId"),
        CONSTRAINT "FK_payments_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس payments
    await this.safeCreateIndex(queryRunner, 'IDX_payments_user_created', `
      CREATE INDEX IF NOT EXISTS "IDX_payments_user_created" ON "payments" ("userId", "createdAt")
    `);

    // ایجاد جدول banners
    await this.safeCreateTable(queryRunner, 'banners', `
      CREATE TABLE "banners" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "image" character varying(512) NOT NULL,
        "link" character varying(1024) NOT NULL,
        "position" "billing_banner_position_enum" NOT NULL,
        "startAt" TIMESTAMP NOT NULL,
        "endAt" TIMESTAMP NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_banners" PRIMARY KEY ("id"),
        CONSTRAINT "FK_banners_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // ایجاد ایندکس banners
    await this.safeCreateIndex(queryRunner, 'IDX_banners_position_active_window', `
      CREATE INDEX IF NOT EXISTS "IDX_banners_position_active_window"
      ON "banners" ("position", "isActive", "startAt", "endAt")
    `);

    // درج داده‌های اولیه در features (فقط اگر جدول خالی است)
    const featuresCount = await queryRunner.query(`SELECT COUNT(*) FROM "features"`);
    if (parseInt(featuresCount[0].count) === 0) {
      await queryRunner.query(`
        INSERT INTO "features" ("id", "createdAt", "updatedAt", "code", "name", "valueType") VALUES
        (uuid_generate_v4(), NOW(), NOW(), 'SMS', 'SMS credits', 'COUNT'),
        (uuid_generate_v4(), NOW(), NOW(), 'LISTING_PIN', 'Listing pin', 'COUNT'),
        (uuid_generate_v4(), NOW(), NOW(), 'LISTING_BOLD', 'Listing bold highlight', 'DURATION')
      `);
      console.log('Inserted initial features data');
    } else {
      console.log('Features table already has data, skipping initial insert');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // حذف جداول با بررسی وجود
    await queryRunner.query(`DROP TABLE IF EXISTS "banners"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "payments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_features"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "user_subscriptions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "features"`);
    
    // حذف enumها با بررسی وجود
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_banner_position_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_payment_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_payment_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_feature_value_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "billing_subscription_type_enum"`);
  }

  // Helper methods
  private async safeCreateEnum(queryRunner: QueryRunner, enumName: string, values: string[]): Promise<void> {
    const enumExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_type 
        WHERE typname = $1
      )
    `, [enumName]);

    if (!enumExists[0].exists) {
      const valuesList = values.map(v => `'${v}'`).join(', ');
      await queryRunner.query(`
        CREATE TYPE "${enumName}" AS ENUM(${valuesList})
      `);
      console.log(`Created enum: ${enumName}`);
    } else {
      console.log(`Enum ${enumName} already exists, skipping creation`);
    }
  }

  private async safeCreateTable(queryRunner: QueryRunner, tableName: string, createQuery: string): Promise<void> {
    const tableExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = $1
      )
    `, [tableName]);

    if (!tableExists[0].exists) {
      await queryRunner.query(createQuery);
      console.log(`Created table: ${tableName}`);
    } else {
      console.log(`Table ${tableName} already exists, skipping creation`);
    }
  }

  private async safeCreateIndex(queryRunner: QueryRunner, indexName: string, createQuery: string): Promise<void> {
    const indexExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = $1
      )
    `, [indexName]);

    if (!indexExists[0].exists) {
      await queryRunner.query(createQuery);
      console.log(`Created index: ${indexName}`);
    } else {
      console.log(`Index ${indexName} already exists, skipping creation`);
    }
  }
}