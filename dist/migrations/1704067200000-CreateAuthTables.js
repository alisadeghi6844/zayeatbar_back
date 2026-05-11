"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateAuthTables1704067200000 = void 0;
const typeorm_1 = require("typeorm");
class CreateAuthTables1704067200000 {
    constructor() {
        this.name = 'CreateAuthTables1704067200000';
    }
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'users',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    generationStrategy: 'uuid',
                    default: 'uuid_generate_v4()',
                },
                {
                    name: 'phone',
                    type: 'varchar',
                    length: '20',
                    isUnique: true,
                },
                {
                    name: 'firstName',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'lastName',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'province',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'city',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'userType',
                    type: 'enum',
                    enum: ['INDIVIDUAL', 'COMPANY'],
                    default: "'INDIVIDUAL'",
                },
                {
                    name: 'companyName',
                    type: 'varchar',
                    length: '200',
                    isNullable: true,
                },
                {
                    name: 'role',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'businessCategoryIds',
                    type: 'jsonb',
                    isNullable: true,
                },
                {
                    name: 'isVerified',
                    type: 'boolean',
                    default: false,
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
                    onUpdate: 'CURRENT_TIMESTAMP(6)',
                },
            ],
        }), true);
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'IDX_users_phone',
            columnNames: ['phone'],
            isUnique: true,
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'otps',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    generationStrategy: 'uuid',
                    default: 'uuid_generate_v4()',
                },
                {
                    name: 'phone',
                    type: 'varchar',
                    length: '20',
                },
                {
                    name: 'code',
                    type: 'varchar',
                    length: '10',
                },
                {
                    name: 'expiresAt',
                    type: 'timestamp',
                },
                {
                    name: 'isUsed',
                    type: 'boolean',
                    default: false,
                },
                {
                    name: 'createdAt',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP(6)',
                },
            ],
        }), true);
        await queryRunner.createIndex('otps', new typeorm_1.TableIndex({
            name: 'IDX_otps_phone',
            columnNames: ['phone'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'refresh_tokens',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    generationStrategy: 'uuid',
                    default: 'uuid_generate_v4()',
                },
                {
                    name: 'token',
                    type: 'varchar',
                    length: '500',
                    isUnique: true,
                },
                {
                    name: 'expiresAt',
                    type: 'timestamp',
                },
                {
                    name: 'userId',
                    type: 'uuid',
                },
                {
                    name: 'createdAt',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP(6)',
                },
            ],
            foreignKeys: [
                {
                    columnNames: ['userId'],
                    referencedTableName: 'users',
                    referencedColumnNames: ['id'],
                    onDelete: 'CASCADE',
                },
            ],
        }), true);
        await queryRunner.createIndex('refresh_tokens', new typeorm_1.TableIndex({
            name: 'IDX_refresh_tokens_token',
            columnNames: ['token'],
            isUnique: true,
        }));
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    }
    async down(queryRunner) {
        await queryRunner.dropTable('refresh_tokens');
        await queryRunner.dropTable('otps');
        await queryRunner.dropTable('users');
    }
}
exports.CreateAuthTables1704067200000 = CreateAuthTables1704067200000;
//# sourceMappingURL=1704067200000-CreateAuthTables.js.map