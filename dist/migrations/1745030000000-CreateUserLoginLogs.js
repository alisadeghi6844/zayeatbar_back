"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUserLoginLogs1745030000000 = void 0;
class CreateUserLoginLogs1745030000000 {
    constructor() {
        this.name = 'CreateUserLoginLogs1745030000000';
    }
    async up(queryRunner) {
        const tableExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'user_login_logs'
      )
    `);
        if (!tableExists[0].exists) {
            await queryRunner.query(`
        CREATE TABLE "user_login_logs" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
          "userId" uuid NOT NULL,
          "loggedInAt" TIMESTAMP NOT NULL,
          "ip" character varying(45),
          "userAgent" character varying(512),
          "scope" character varying(10) NOT NULL,
          CONSTRAINT "PK_user_login_logs" PRIMARY KEY ("id")
        )
      `);
            console.log('Created table: user_login_logs');
            await queryRunner.query(`
        CREATE INDEX "IDX_user_login_logs_user_logged"
        ON "user_login_logs" ("userId", "loggedInAt")
      `);
            console.log('Created index: IDX_user_login_logs_user_logged');
            await queryRunner.query(`
        ALTER TABLE "user_login_logs"
        ADD CONSTRAINT "FK_user_login_logs_userId"
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      `);
            console.log('Created foreign key: FK_user_login_logs_userId');
        }
        else {
            console.log('Table user_login_logs already exists, checking for missing constraints...');
            const indexExists = await queryRunner.query(`
        SELECT EXISTS (
          SELECT 1 FROM pg_indexes 
          WHERE indexname = 'IDX_user_login_logs_user_logged'
        )
      `);
            if (!indexExists[0].exists) {
                await queryRunner.query(`
          CREATE INDEX "IDX_user_login_logs_user_logged"
          ON "user_login_logs" ("userId", "loggedInAt")
        `);
                console.log('Created missing index: IDX_user_login_logs_user_logged');
            }
            const constraintExists = await queryRunner.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'FK_user_login_logs_userId'
          AND table_name = 'user_login_logs'
        )
      `);
            if (!constraintExists[0].exists) {
                await queryRunner.query(`
          ALTER TABLE "user_login_logs"
          ADD CONSTRAINT "FK_user_login_logs_userId"
          FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
        `);
                console.log('Created missing foreign key: FK_user_login_logs_userId');
            }
        }
    }
    async down(queryRunner) {
        const constraintExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'FK_user_login_logs_userId'
        AND table_name = 'user_login_logs'
      )
    `);
        if (constraintExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "user_login_logs" DROP CONSTRAINT "FK_user_login_logs_userId"`);
            console.log('Dropped foreign key: FK_user_login_logs_userId');
        }
        const indexExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'IDX_user_login_logs_user_logged'
      )
    `);
        if (indexExists[0].exists) {
            await queryRunner.query(`DROP INDEX "public"."IDX_user_login_logs_user_logged"`);
            console.log('Dropped index: IDX_user_login_logs_user_logged');
        }
        const tableExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'user_login_logs'
      )
    `);
        if (tableExists[0].exists) {
            await queryRunner.query(`DROP TABLE "user_login_logs"`);
            console.log('Dropped table: user_login_logs');
        }
    }
}
exports.CreateUserLoginLogs1745030000000 = CreateUserLoginLogs1745030000000;
//# sourceMappingURL=1745030000000-CreateUserLoginLogs.js.map