import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserNationalCode1766000000000 implements MigrationInterface {
  name = 'AddUserNationalCode1766000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "nationalCode" character varying(10)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_users_nationalCode_unique" ON "users" ("nationalCode") WHERE "nationalCode" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_nationalCode_unique"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "nationalCode"`);
  }
}
