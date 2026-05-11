import { MigrationInterface, QueryRunner } from 'typeorm';

export class ListingPriceUnitPerNumber1745040000000 implements MigrationInterface {
  name = 'ListingPriceUnitPerNumber1745040000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // بررسی وجود مقدار در enum قبل از اضافه کردن
    const valueExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_enum
        WHERE enumtypid = (
          SELECT oid FROM pg_type WHERE typname = 'listings_priceunit_enum'
        )
        AND enumlabel = 'TOMAN_PER_NUMBER'
      )
    `);

    if (!valueExists[0].exists) {
      await queryRunner.query(`
        ALTER TYPE "public"."listings_priceunit_enum" 
        ADD VALUE 'TOMAN_PER_NUMBER'
      `);
      console.log('Added value TOMAN_PER_NUMBER to enum listings_priceunit_enum');
    } else {
      console.log('Value TOMAN_PER_NUMBER already exists in enum, skipping');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // PostgreSQL نمی‌تواند مقدار را از enum حذف کند مگر اینکه کل enum را دوباره بسازیم
    // بنابراین در متد down معمولاً کاری نمی‌کنیم
    console.log('Cannot remove enum value, manual intervention might be needed');
  }
}