"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateStoredFilesAndCategoryFileRef1744632000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateStoredFilesAndCategoryFileRef1744632000000 {
    constructor() {
        this.name = 'CreateStoredFilesAndCategoryFileRef1744632000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'categories') THEN
          CREATE TABLE "public"."categories" (
            "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "name" character varying NOT NULL,
            "slug" character varying NOT NULL,
            "description" text,
            "parentId" uuid,
            "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
            "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
            CONSTRAINT "PK_categories" PRIMARY KEY ("id"),
            CONSTRAINT "UQ_categories_slug" UNIQUE ("slug"),
            CONSTRAINT "FK_categories_parentId" FOREIGN KEY ("parentId") REFERENCES "categories"("id") ON DELETE SET NULL
          );
        END IF;
      END
      $$;
    `);
        const hasStoredFiles = await queryRunner.hasTable('stored_files');
        if (!hasStoredFiles) {
            await queryRunner.createTable(new typeorm_1.Table({
                name: 'stored_files',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        generationStrategy: 'uuid',
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP(6)',
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP(6)',
                    },
                    {
                        name: 'originalName',
                        type: 'varchar',
                        length: '255',
                    },
                    {
                        name: 'fileName',
                        type: 'varchar',
                        length: '255',
                    },
                    {
                        name: 'mimeType',
                        type: 'varchar',
                        length: '100',
                    },
                    {
                        name: 'size',
                        type: 'bigint',
                    },
                    {
                        name: 'diskPath',
                        type: 'varchar',
                        length: '500',
                        isUnique: true,
                    },
                    {
                        name: 'publicPath',
                        type: 'varchar',
                        length: '500',
                    },
                    {
                        name: 'bucket',
                        type: 'varchar',
                        length: '100',
                        default: "'general'",
                    },
                ],
            }), true);
        }
        const hasImageFileId = await queryRunner.hasColumn('categories', 'imageFileId');
        if (!hasImageFileId) {
            await queryRunner.addColumn('categories', new typeorm_1.TableColumn({
                name: 'imageFileId',
                type: 'uuid',
                isNullable: true,
            }));
        }
        const categoriesTable = await queryRunner.getTable('categories');
        const hasImageIndex = categoriesTable?.indices.some((idx) => idx.name === 'IDX_categories_imageFileId');
        if (!hasImageIndex) {
            await queryRunner.createIndex('categories', new typeorm_1.TableIndex({
                name: 'IDX_categories_imageFileId',
                columnNames: ['imageFileId'],
            }));
        }
        const hasImageFk = categoriesTable?.foreignKeys.some((fk) => fk.name === 'FK_categories_imageFileId_stored_files');
        if (!hasImageFk) {
            await queryRunner.createForeignKey('categories', new typeorm_1.TableForeignKey({
                name: 'FK_categories_imageFileId_stored_files',
                columnNames: ['imageFileId'],
                referencedTableName: 'stored_files',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('categories');
        const fk = table?.foreignKeys.find((f) => f.name === 'FK_categories_imageFileId_stored_files');
        if (fk) {
            await queryRunner.dropForeignKey('categories', fk);
        }
        const hasCategoriesImageIndex = table?.indices.some((idx) => idx.name === 'IDX_categories_imageFileId');
        if (hasCategoriesImageIndex) {
            await queryRunner.dropIndex('categories', 'IDX_categories_imageFileId');
        }
        const hasImageFileId = await queryRunner.hasColumn('categories', 'imageFileId');
        if (hasImageFileId) {
            await queryRunner.dropColumn('categories', 'imageFileId');
        }
        const hasStoredFiles = await queryRunner.hasTable('stored_files');
        if (hasStoredFiles) {
            await queryRunner.dropTable('stored_files');
        }
    }
}
exports.CreateStoredFilesAndCategoryFileRef1744632000000 = CreateStoredFilesAndCategoryFileRef1744632000000;
//# sourceMappingURL=1744632000000-CreateStoredFilesAndCategoryFileRef.js.map