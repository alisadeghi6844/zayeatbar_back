import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddUserAvatarFileRef1744639200000 implements MigrationInterface {
  name = 'AddUserAvatarFileRef1744639200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasAvatarFileId = await queryRunner.hasColumn('users', 'avatarFileId');
    if (!hasAvatarFileId) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'avatarFileId',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }

    const usersTable = await queryRunner.getTable('users');
    const hasAvatarIndex = usersTable?.indices.some(
      (idx) => idx.name === 'IDX_users_avatarFileId',
    );
    if (!hasAvatarIndex) {
      await queryRunner.createIndex(
        'users',
        new TableIndex({
          name: 'IDX_users_avatarFileId',
          columnNames: ['avatarFileId'],
        }),
      );
    }

    const hasAvatarFk = usersTable?.foreignKeys.some(
      (fk) => fk.name === 'FK_users_avatarFileId_stored_files',
    );
    if (!hasAvatarFk) {
      await queryRunner.createForeignKey(
        'users',
        new TableForeignKey({
          name: 'FK_users_avatarFileId_stored_files',
          columnNames: ['avatarFileId'],
          referencedTableName: 'stored_files',
          referencedColumnNames: ['id'],
          onDelete: 'SET NULL',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    const fk = table?.foreignKeys.find(
      (f) => f.name === 'FK_users_avatarFileId_stored_files',
    );
    if (fk) {
      await queryRunner.dropForeignKey('users', fk);
    }
    const hasAvatarIndex = table?.indices.some(
      (idx) => idx.name === 'IDX_users_avatarFileId',
    );
    if (hasAvatarIndex) {
      await queryRunner.dropIndex('users', 'IDX_users_avatarFileId');
    }
    const hasAvatarFileId = await queryRunner.hasColumn('users', 'avatarFileId');
    if (hasAvatarFileId) {
      await queryRunner.dropColumn('users', 'avatarFileId');
    }
  }
}
