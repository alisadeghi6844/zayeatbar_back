import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUserPasswordColumn1704067200001 implements MigrationInterface {
  name = 'AddUserPasswordColumn1704067200001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasPassword = await queryRunner.hasColumn('users', 'password');
    if (hasPassword) return;
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'password',
        type: 'varchar',
        length: '255',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasPassword = await queryRunner.hasColumn('users', 'password');
    if (!hasPassword) return;
    await queryRunner.dropColumn('users', 'password');
  }
}
