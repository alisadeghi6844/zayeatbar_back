import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserProfileDescription1777800000000 implements MigrationInterface {
  name = 'AddUserProfileDescription1777800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "description" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "description"`);
  }
}
