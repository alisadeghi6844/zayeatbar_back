"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserAvatarFileRef1744639200000 = void 0;
const typeorm_1 = require("typeorm");
class AddUserAvatarFileRef1744639200000 {
    constructor() {
        this.name = 'AddUserAvatarFileRef1744639200000';
    }
    async up(queryRunner) {
        const hasAvatarFileId = await queryRunner.hasColumn('users', 'avatarFileId');
        if (!hasAvatarFileId) {
            await queryRunner.addColumn('users', new typeorm_1.TableColumn({
                name: 'avatarFileId',
                type: 'uuid',
                isNullable: true,
            }));
        }
        const usersTable = await queryRunner.getTable('users');
        const hasAvatarIndex = usersTable?.indices.some((idx) => idx.name === 'IDX_users_avatarFileId');
        if (!hasAvatarIndex) {
            await queryRunner.createIndex('users', new typeorm_1.TableIndex({
                name: 'IDX_users_avatarFileId',
                columnNames: ['avatarFileId'],
            }));
        }
        const hasAvatarFk = usersTable?.foreignKeys.some((fk) => fk.name === 'FK_users_avatarFileId_stored_files');
        if (!hasAvatarFk) {
            await queryRunner.createForeignKey('users', new typeorm_1.TableForeignKey({
                name: 'FK_users_avatarFileId_stored_files',
                columnNames: ['avatarFileId'],
                referencedTableName: 'stored_files',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('users');
        const fk = table?.foreignKeys.find((f) => f.name === 'FK_users_avatarFileId_stored_files');
        if (fk) {
            await queryRunner.dropForeignKey('users', fk);
        }
        const hasAvatarIndex = table?.indices.some((idx) => idx.name === 'IDX_users_avatarFileId');
        if (hasAvatarIndex) {
            await queryRunner.dropIndex('users', 'IDX_users_avatarFileId');
        }
        const hasAvatarFileId = await queryRunner.hasColumn('users', 'avatarFileId');
        if (hasAvatarFileId) {
            await queryRunner.dropColumn('users', 'avatarFileId');
        }
    }
}
exports.AddUserAvatarFileRef1744639200000 = AddUserAvatarFileRef1744639200000;
//# sourceMappingURL=1744639200000-AddUserAvatarFileRef.js.map