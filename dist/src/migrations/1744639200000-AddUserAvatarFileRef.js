"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserAvatarFileRef1744639200000 = void 0;
const typeorm_1 = require("typeorm");
class AddUserAvatarFileRef1744639200000 {
    name = 'AddUserAvatarFileRef1744639200000';
    async up(queryRunner) {
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'avatarFileId',
            type: 'uuid',
            isNullable: true,
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'IDX_users_avatarFileId',
            columnNames: ['avatarFileId'],
        }));
        await queryRunner.createForeignKey('users', new typeorm_1.TableForeignKey({
            name: 'FK_users_avatarFileId_stored_files',
            columnNames: ['avatarFileId'],
            referencedTableName: 'stored_files',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('users');
        const fk = table?.foreignKeys.find((f) => f.name === 'FK_users_avatarFileId_stored_files');
        if (fk) {
            await queryRunner.dropForeignKey('users', fk);
        }
        await queryRunner.dropIndex('users', 'IDX_users_avatarFileId');
        await queryRunner.dropColumn('users', 'avatarFileId');
    }
}
exports.AddUserAvatarFileRef1744639200000 = AddUserAvatarFileRef1744639200000;
//# sourceMappingURL=1744639200000-AddUserAvatarFileRef.js.map