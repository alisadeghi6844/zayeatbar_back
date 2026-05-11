import { MigrationInterface, QueryRunner } from 'typeorm';

export class EnhanceUserEntity1744567200000 implements MigrationInterface {
  name = 'EnhanceUserEntity1744567200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if the enum type exists, if not create it, otherwise add the value
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_systemrole_enum') THEN
          CREATE TYPE "public"."users_systemrole_enum" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN');
        ELSE
          ALTER TYPE "public"."users_systemrole_enum" ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';
        END IF;
      END
      $$;
    `);

    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email" varchar(255) UNIQUE`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "isActive" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "isBanned" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "systemRole" "public"."users_systemrole_enum" NOT NULL DEFAULT 'USER'`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "permissions" jsonb`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "lastLoginAt" timestamp`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "lastLoginIp" varchar(45)`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "companyNationalId" varchar(50)`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "deletedAt" timestamp`);

    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_users_email" ON "users" ("email")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_users_userType" ON "users" ("userType")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_users_systemRole" ON "users" ("systemRole")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_systemRole"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_userType"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_email"`);

    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "companyNationalId"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "lastLoginIp"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "lastLoginAt"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "permissions"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "isBanned"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "isActive"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "email"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "systemRole"`);
  }
}
