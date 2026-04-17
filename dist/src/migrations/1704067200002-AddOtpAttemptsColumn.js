"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddOtpAttemptsColumn1704067200002 = void 0;
const typeorm_1 = require("typeorm");
class AddOtpAttemptsColumn1704067200002 {
    name = 'AddOtpAttemptsColumn1704067200002';
    async up(queryRunner) {
        await queryRunner.addColumn('otps', new typeorm_1.TableColumn({
            name: 'attempts',
            type: 'int',
            default: 0,
            isNullable: false,
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropColumn('otps', 'attempts');
    }
}
exports.AddOtpAttemptsColumn1704067200002 = AddOtpAttemptsColumn1704067200002;
//# sourceMappingURL=1704067200002-AddOtpAttemptsColumn.js.map