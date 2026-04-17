"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserPasswordColumn1704067200001 = void 0;
const typeorm_1 = require("typeorm");
class AddUserPasswordColumn1704067200001 {
    name = 'AddUserPasswordColumn1704067200001';
    async up(queryRunner) {
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: true,
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropColumn('users', 'password');
    }
}
exports.AddUserPasswordColumn1704067200001 = AddUserPasswordColumn1704067200001;
//# sourceMappingURL=1704067200001-AddUserPasswordColumn.js.map