"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserPasswordColumn1704067200001 = void 0;
const typeorm_1 = require("typeorm");
class AddUserPasswordColumn1704067200001 {
    constructor() {
        this.name = 'AddUserPasswordColumn1704067200001';
    }
    async up(queryRunner) {
        const hasPassword = await queryRunner.hasColumn('users', 'password');
        if (hasPassword)
            return;
        await queryRunner.addColumn('users', new typeorm_1.TableColumn({
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: true,
        }));
    }
    async down(queryRunner) {
        const hasPassword = await queryRunner.hasColumn('users', 'password');
        if (!hasPassword)
            return;
        await queryRunner.dropColumn('users', 'password');
    }
}
exports.AddUserPasswordColumn1704067200001 = AddUserPasswordColumn1704067200001;
//# sourceMappingURL=1704067200001-AddUserPasswordColumn.js.map