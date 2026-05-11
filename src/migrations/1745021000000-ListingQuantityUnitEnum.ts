import { MigrationInterface, QueryRunner } from 'typeorm';

export class ListingQuantityUnitEnum1745021000000 implements MigrationInterface {
  name = 'ListingQuantityUnitEnum1745021000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // بررسی وجود enum قبل از ایجاد
    const enumExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_type 
        WHERE typname = 'listings_unit_enum'
      )
    `);

    if (!enumExists[0].exists) {
      await queryRunner.query(`
        CREATE TYPE "public"."listings_unit_enum" AS ENUM ('TON', 'KILOGRAM', 'NUMBER')
      `);
      console.log('Created enum: listings_unit_enum');
    } else {
      console.log('Enum listings_unit_enum already exists, skipping creation');
    }

    // تبدیل ستون unit به enum جدید (حتماً این بخش اجرا شود حتی اگر enum قبلاً وجود داشته باشد)
    await queryRunner.query(`
      ALTER TABLE "listings"
      ALTER COLUMN "unit" DROP DEFAULT,
      ALTER COLUMN "unit" TYPE "public"."listings_unit_enum"
      USING (
        CASE
          WHEN UPPER(TRIM("unit"::text)) IN ('TON', 'T') THEN 'TON'::listings_unit_enum
          WHEN UPPER(TRIM("unit"::text)) IN ('KILOGRAM', 'KG') THEN 'KILOGRAM'::listings_unit_enum
          WHEN UPPER(TRIM("unit"::text)) IN ('NUMBER', 'COUNT', 'PIECE', 'UNIT') THEN 'NUMBER'::listings_unit_enum
          ELSE 'TON'::listings_unit_enum
        END
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // برگرداندن ستون به نوع قبلی
    await queryRunner.query(`
      ALTER TABLE "listings" 
      ALTER COLUMN "unit" TYPE character varying(30) 
      USING ("unit"::text)
    `);
    
    // فقط در صورتی که enum وجود دارد و به آن وابستگی نیست حذف کن
    await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."listings_unit_enum"
    `);
  }
}