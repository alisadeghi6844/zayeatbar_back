"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateContactMessages1777600000000 = void 0;
class CreateContactMessages1777600000000 {
    constructor() {
        this.name = 'CreateContactMessages1777600000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contact_messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "firstName" character varying(100) NOT NULL,
        "lastName" character varying(100) NOT NULL,
        "phone" character varying(20) NOT NULL,
        "email" character varying(200),
        "subject" character varying(180) NOT NULL,
        "message" text NOT NULL,
        CONSTRAINT "PK_contact_messages_id" PRIMARY KEY ("id")
      )
    `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_contact_messages_createdAt" ON "contact_messages" ("createdAt")`);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_contact_messages_createdAt"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "contact_messages"`);
    }
}
exports.CreateContactMessages1777600000000 = CreateContactMessages1777600000000;
//# sourceMappingURL=1777600000000-CreateContactMessages.js.map