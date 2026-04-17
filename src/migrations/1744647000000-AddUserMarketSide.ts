import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserMarketSide1744647000000 implements MigrationInterface {
  name = 'AddUserMarketSide1744647000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."users_marketside_enum" AS ENUM('BUYER', 'SELLER', 'BOTH')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "marketSide" "public"."users_marketside_enum"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "marketSide"`);
    await queryRunner.query(`DROP TYPE "public"."users_marketside_enum"`);
  }
}
