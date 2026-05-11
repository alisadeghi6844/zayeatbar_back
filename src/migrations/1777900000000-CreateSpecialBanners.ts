import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSpecialBanners1777900000000 implements MigrationInterface {
  name = 'CreateSpecialBanners1777900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.safeCreateEnum(queryRunner, 'special_banner_status_enum', [
      'PENDING',
      'APPROVED',
      'REJECTED',
    ]);

    await this.safeCreateTable(queryRunner, 'special_banners', `
      CREATE TABLE "special_banners" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "userId" uuid NOT NULL,
        "title" character varying(120) NOT NULL,
        "description" character varying(2000) NOT NULL,
        "imageFileId" uuid NOT NULL,
        "status" "special_banner_status_enum" NOT NULL DEFAULT 'PENDING'::"special_banner_status_enum",
        "rejectReason" character varying(2000),
        "startAt" TIMESTAMP,
        "endAt" TIMESTAMP,
        "isActive" boolean NOT NULL DEFAULT false,
        CONSTRAINT "PK_special_banners" PRIMARY KEY ("id"),
        CONSTRAINT "FK_special_banners_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_special_banners_imageFileId" FOREIGN KEY ("imageFileId") REFERENCES "stored_files"("id") ON DELETE CASCADE
      )
    `);

    await this.safeCreateIndex(queryRunner, 'IDX_special_banners_status_active_window', `
      CREATE INDEX IF NOT EXISTS "IDX_special_banners_status_active_window"
      ON "special_banners" ("status", "isActive", "startAt", "endAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "special_banners"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "special_banner_status_enum"`);
  }

  private async safeCreateEnum(
    queryRunner: QueryRunner,
    enumName: string,
    values: string[],
  ): Promise<void> {
    const enumExists = await queryRunner.query(
      `
      SELECT EXISTS (
        SELECT 1 FROM pg_type 
        WHERE typname = $1
      )
    `,
      [enumName],
    );

    if (!enumExists[0].exists) {
      const valuesList = values.map((v) => `'${v}'`).join(', ');
      await queryRunner.query(`
        CREATE TYPE "${enumName}" AS ENUM(${valuesList})
      `);
    }
  }

  private async safeCreateTable(
    queryRunner: QueryRunner,
    tableName: string,
    createQuery: string,
  ): Promise<void> {
    const tableExists = await queryRunner.query(
      `
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = $1
      )
    `,
      [tableName],
    );

    if (!tableExists[0].exists) {
      await queryRunner.query(createQuery);
    }
  }

  private async safeCreateIndex(
    queryRunner: QueryRunner,
    indexName: string,
    createQuery: string,
  ): Promise<void> {
    const indexExists = await queryRunner.query(
      `
      SELECT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = $1
      )
    `,
      [indexName],
    );

    if (!indexExists[0].exists) {
      await queryRunner.query(createQuery);
    }
  }
}

