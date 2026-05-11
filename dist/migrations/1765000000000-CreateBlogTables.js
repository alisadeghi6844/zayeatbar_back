"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateBlogTables1765000000000 = void 0;
class CreateBlogTables1765000000000 {
    constructor() {
        this.name = 'CreateBlogTables1765000000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "public"."blog_posts_status_enum" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "blog_categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "name" character varying(180) NOT NULL,
        "slug" character varying(220) NOT NULL,
        "description" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "seoTitle" character varying(180),
        "seoDescription" character varying(320),
        "seoTags" jsonb,
        "parentId" uuid,
        CONSTRAINT "UQ_blog_categories_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_blog_categories_id" PRIMARY KEY ("id")
      );
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "blog_posts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "title" character varying(220) NOT NULL,
        "subtitle" character varying(220),
        "slug" character varying(260) NOT NULL,
        "excerpt" character varying(500),
        "content" text NOT NULL,
        "categoryId" uuid NOT NULL,
        "status" "public"."blog_posts_status_enum" NOT NULL DEFAULT 'DRAFT',
        "isFeatured" boolean NOT NULL DEFAULT false,
        "coverImageFileId" uuid,
        "publishedAt" TIMESTAMP,
        "seoTitle" character varying(180),
        "seoDescription" character varying(320),
        "seoTags" jsonb,
        "authorAdminId" uuid,
        CONSTRAINT "UQ_blog_posts_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_blog_posts_id" PRIMARY KEY ("id")
      );
    `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_blog_categories_isActive" ON "blog_categories" ("isActive");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_blog_categories_parentId" ON "blog_categories" ("parentId");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_blog_posts_status_publishedAt" ON "blog_posts" ("status", "publishedAt");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_blog_posts_categoryId" ON "blog_posts" ("categoryId");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_blog_posts_isFeatured" ON "blog_posts" ("isFeatured");`);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "blog_categories"
        ADD CONSTRAINT "FK_blog_categories_parentId"
        FOREIGN KEY ("parentId") REFERENCES "blog_categories"("id")
        ON DELETE RESTRICT;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "blog_posts"
        ADD CONSTRAINT "FK_blog_posts_categoryId"
        FOREIGN KEY ("categoryId") REFERENCES "blog_categories"("id")
        ON DELETE RESTRICT;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "blog_posts"
        ADD CONSTRAINT "FK_blog_posts_coverImageFileId"
        FOREIGN KEY ("coverImageFileId") REFERENCES "stored_files"("id")
        ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "blog_posts"
        ADD CONSTRAINT "FK_blog_posts_authorAdminId"
        FOREIGN KEY ("authorAdminId") REFERENCES "users"("id")
        ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "blog_posts" DROP CONSTRAINT IF EXISTS "FK_blog_posts_authorAdminId";`);
        await queryRunner.query(`ALTER TABLE "blog_posts" DROP CONSTRAINT IF EXISTS "FK_blog_posts_coverImageFileId";`);
        await queryRunner.query(`ALTER TABLE "blog_posts" DROP CONSTRAINT IF EXISTS "FK_blog_posts_categoryId";`);
        await queryRunner.query(`ALTER TABLE "blog_categories" DROP CONSTRAINT IF EXISTS "FK_blog_categories_parentId";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_blog_posts_isFeatured";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_blog_posts_categoryId";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_blog_posts_status_publishedAt";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_blog_categories_parentId";`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_blog_categories_isActive";`);
        await queryRunner.query(`DROP TABLE IF EXISTS "blog_posts";`);
        await queryRunner.query(`DROP TABLE IF EXISTS "blog_categories";`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."blog_posts_status_enum";`);
    }
}
exports.CreateBlogTables1765000000000 = CreateBlogTables1765000000000;
//# sourceMappingURL=1765000000000-CreateBlogTables.js.map