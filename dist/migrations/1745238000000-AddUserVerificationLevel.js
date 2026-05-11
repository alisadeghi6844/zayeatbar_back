"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserVerificationLevel1745238000000 = void 0;
class AddUserVerificationLevel1745238000000 {
    constructor() {
        this.name = 'AddUserVerificationLevel1745238000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`DO $$ BEGIN
        CREATE TYPE "public"."users_verificationlevel_enum" AS ENUM('LEVEL_1_LOGGED_IN', 'LEVEL_2_PROFILE_COMPLETED', 'LEVEL_3_DOCUMENTS_UPLOADED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "verificationLevel" "public"."users_verificationlevel_enum" NOT NULL DEFAULT 'LEVEL_1_LOGGED_IN'`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "verificationLevel"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_verificationlevel_enum"`);
    }
}
exports.AddUserVerificationLevel1745238000000 = AddUserVerificationLevel1745238000000;
//# sourceMappingURL=1745238000000-AddUserVerificationLevel.js.map