import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserVerificationLevel1745238000000 implements MigrationInterface {
  name = 'AddUserVerificationLevel1745238000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN
        CREATE TYPE "public"."users_verificationlevel_enum" AS ENUM('LEVEL_1_LOGGED_IN', 'LEVEL_2_PROFILE_COMPLETED', 'LEVEL_3_DOCUMENTS_UPLOADED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "verificationLevel" "public"."users_verificationlevel_enum" NOT NULL DEFAULT 'LEVEL_1_LOGGED_IN'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "verificationLevel"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_verificationlevel_enum"`);
  }
}
