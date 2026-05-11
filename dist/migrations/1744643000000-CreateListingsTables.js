"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateListingsTables1744643000000 = void 0;
class CreateListingsTables1744643000000 {
    constructor() {
        this.name = 'CreateListingsTables1744643000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "public"."listings_type_enum" AS ENUM ('BUY', 'SELL');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "public"."listings_status_enum" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "public"."listings_pricetype_enum" AS ENUM ('FIXED', 'NEGOTIABLE', 'BARTER');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "public"."listing_media_mediatype_enum" AS ENUM ('IMAGE', 'VIDEO');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "listings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "title" character varying(180) NOT NULL,
        "type" "public"."listings_type_enum" NOT NULL,
        "status" "public"."listings_status_enum" NOT NULL DEFAULT 'PENDING',
        "ownerId" uuid NOT NULL,
        "categoryId" uuid NOT NULL,
        "quantity" numeric(18,3) NOT NULL,
        "unit" character varying(30) NOT NULL,
        "description" text,
        "province" character varying(100) NOT NULL,
        "city" character varying(100) NOT NULL,
        "priceType" "public"."listings_pricetype_enum" NOT NULL,
        "priceAmount" bigint,
        "currency" character varying(8) NOT NULL DEFAULT 'IRR',
        "isFeatured" boolean NOT NULL DEFAULT false,
        "viewsCount" integer NOT NULL DEFAULT 0,
        "contactsCount" integer NOT NULL DEFAULT 0,
        "sortScore" integer NOT NULL DEFAULT 0,
        "publishedAt" TIMESTAMP,
        "expiresAt" TIMESTAMP,
        "rejectReason" text,
        "reviewedAt" TIMESTAMP,
        "reviewedByAdminId" uuid,
        CONSTRAINT "PK_listings_id" PRIMARY KEY ("id")
      );
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "listing_media" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "listingId" uuid NOT NULL,
        "fileId" uuid NOT NULL,
        "mediaType" "public"."listing_media_mediatype_enum" NOT NULL,
        "isPrimary" boolean NOT NULL DEFAULT false,
        "order" integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_listing_media_id" PRIMARY KEY ("id")
      );
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "listing_attribute_values" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        "listingId" uuid NOT NULL,
        "attributeId" uuid NOT NULL,
        "optionId" uuid,
        "valueText" character varying(500),
        "valueNumber" numeric(18,3),
        "valueBoolean" boolean,
        "valueJson" jsonb,
        CONSTRAINT "PK_listing_attribute_values_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_listing_attribute_per_listing" UNIQUE ("listingId", "attributeId")
      );
    `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_listings_type_status" ON "listings" ("type", "status");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_listings_categoryId" ON "listings" ("categoryId");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_listings_city_province" ON "listings" ("city", "province");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_listings_createdAt" ON "listings" ("createdAt");`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_listing_media_listing_order" ON "listing_media" ("listingId", "order");`);
        await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_listing_media_primary_per_listing"
      ON "listing_media" ("listingId")
      WHERE "isPrimary" = true;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listings"
        ADD CONSTRAINT "FK_listings_ownerId_users"
        FOREIGN KEY ("ownerId") REFERENCES "users"("id")
        ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listings"
        ADD CONSTRAINT "FK_listings_categoryId_categories"
        FOREIGN KEY ("categoryId") REFERENCES "categories"("id")
        ON DELETE RESTRICT;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listings"
        ADD CONSTRAINT "FK_listings_reviewedByAdminId_users"
        FOREIGN KEY ("reviewedByAdminId") REFERENCES "users"("id")
        ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listing_media"
        ADD CONSTRAINT "FK_listing_media_listingId_listings"
        FOREIGN KEY ("listingId") REFERENCES "listings"("id")
        ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listing_media"
        ADD CONSTRAINT "FK_listing_media_fileId_stored_files"
        FOREIGN KEY ("fileId") REFERENCES "stored_files"("id")
        ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listing_attribute_values"
        ADD CONSTRAINT "FK_lav_listingId_listings"
        FOREIGN KEY ("listingId") REFERENCES "listings"("id")
        ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listing_attribute_values"
        ADD CONSTRAINT "FK_lav_attributeId_category_attributes"
        FOREIGN KEY ("attributeId") REFERENCES "category_attributes"("id")
        ON DELETE RESTRICT;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE "listing_attribute_values"
        ADD CONSTRAINT "FK_lav_optionId_attribute_options"
        FOREIGN KEY ("optionId") REFERENCES "attribute_options"("id")
        ON DELETE SET NULL;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END
      $$;
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "listing_attribute_values" DROP CONSTRAINT "FK_lav_optionId_attribute_options";`);
        await queryRunner.query(`ALTER TABLE "listing_attribute_values" DROP CONSTRAINT "FK_lav_attributeId_category_attributes";`);
        await queryRunner.query(`ALTER TABLE "listing_attribute_values" DROP CONSTRAINT "FK_lav_listingId_listings";`);
        await queryRunner.query(`ALTER TABLE "listing_media" DROP CONSTRAINT "FK_listing_media_fileId_stored_files";`);
        await queryRunner.query(`ALTER TABLE "listing_media" DROP CONSTRAINT "FK_listing_media_listingId_listings";`);
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT "FK_listings_reviewedByAdminId_users";`);
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT "FK_listings_categoryId_categories";`);
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT "FK_listings_ownerId_users";`);
        await queryRunner.query(`DROP INDEX "public"."UQ_listing_media_primary_per_listing";`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listing_media_listing_order";`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listings_createdAt";`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listings_city_province";`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listings_categoryId";`);
        await queryRunner.query(`DROP INDEX "public"."IDX_listings_type_status";`);
        await queryRunner.query(`DROP TABLE "listing_attribute_values";`);
        await queryRunner.query(`DROP TABLE "listing_media";`);
        await queryRunner.query(`DROP TABLE "listings";`);
        await queryRunner.query(`DROP TYPE "public"."listing_media_mediatype_enum";`);
        await queryRunner.query(`DROP TYPE "public"."listings_pricetype_enum";`);
        await queryRunner.query(`DROP TYPE "public"."listings_status_enum";`);
        await queryRunner.query(`DROP TYPE "public"."listings_type_enum";`);
    }
}
exports.CreateListingsTables1744643000000 = CreateListingsTables1744643000000;
//# sourceMappingURL=1744643000000-CreateListingsTables.js.map