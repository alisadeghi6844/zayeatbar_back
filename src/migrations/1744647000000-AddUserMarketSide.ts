import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserMarketSide1744647000000 implements MigrationInterface {
  name = 'AddUserMarketSide1744647000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN
        CREATE TYPE "public"."users_marketside_enum" AS ENUM('BUYER', 'SELLER', 'BOTH');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "marketSide" "public"."users_marketside_enum"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "marketSide"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_marketside_enum"`);
  }
}
