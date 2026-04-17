"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateStoredFilesAndCategoryFileRef1744632000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateStoredFilesAndCategoryFileRef1744632000000 {
    name = 'CreateStoredFilesAndCategoryFileRef1744632000000';
    async up(queryRunner) {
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
        await queryRunner.addColumn('categories', new typeorm_1.TableColumn({
            name: 'imageFileId',
            type: 'uuid',
            isNullable: true,
        }));
        await queryRunner.createIndex('categories', new typeorm_1.TableIndex({
            name: 'IDX_categories_imageFileId',
            columnNames: ['imageFileId'],
        }));
        await queryRunner.createForeignKey('categories', new typeorm_1.TableForeignKey({
            name: 'FK_categories_imageFileId_stored_files',
            columnNames: ['imageFileId'],
            referencedTableName: 'stored_files',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('categories');
        const fk = table?.foreignKeys.find((f) => f.name === 'FK_categories_imageFileId_stored_files');
        if (fk) {
            await queryRunner.dropForeignKey('categories', fk);
        }
        await queryRunner.dropIndex('categories', 'IDX_categories_imageFileId');
        await queryRunner.dropColumn('categories', 'imageFileId');
        await queryRunner.dropTable('stored_files');
    }
}
exports.CreateStoredFilesAndCategoryFileRef1744632000000 = CreateStoredFilesAndCategoryFileRef1744632000000;
//# sourceMappingURL=1744632000000-CreateStoredFilesAndCategoryFileRef.js.map