import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddOtpAttemptsColumn1704067200002 implements MigrationInterface {
  name = 'AddOtpAttemptsColumn1704067200002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasAttempts = await queryRunner.hasColumn('otps', 'attempts');
    if (hasAttempts) return;
    await queryRunner.addColumn(
      'otps',
      new TableColumn({
        name: 'attempts',
        type: 'int',
        default: 0,
        isNullable: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasAttempts = await queryRunner.hasColumn('otps', 'attempts');
    if (!hasAttempts) return;
    await queryRunner.dropColumn('otps', 'attempts');
  }
}
