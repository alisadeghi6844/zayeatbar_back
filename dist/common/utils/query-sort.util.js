"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeQuerySortOrder = normalizeQuerySortOrder;
exports.applyQuerySortClauses = applyQuerySortClauses;
exports.applyAllowedQuerySort = applyAllowedQuerySort;
const common_1 = require("@nestjs/common");
function normalizeQuerySortOrder(order) {
    if (order === undefined || order === null || String(order).trim() === '') {
        return 'DESC';
    }
    const u = String(order).trim().toUpperCase();
    if (u === 'ASC')
        return 'ASC';
    if (u === 'DESC')
        return 'DESC';
    throw new common_1.BadRequestException('sortOrder must be asc or desc');
}
function applyQuerySortClauses(qb, clauses) {
    if (!clauses.length) {
        return;
    }
    qb.orderBy(clauses[0].expression, clauses[0].order, clauses[0].nulls);
    for (let i = 1; i < clauses.length; i++) {
        const c = clauses[i];
        qb.addOrderBy(c.expression, c.order, c.nulls);
    }
}
function applyAllowedQuerySort(qb, options) {
    const key = options.sortBy?.trim();
    if (!key) {
        if (!options.defaultSort.length) {
            return;
        }
        applyQuerySortClauses(qb, options.defaultSort);
        return;
    }
    const spec = options.allowedColumns[key];
    if (!spec) {
        const keys = Object.keys(options.allowedColumns).sort().join(', ');
        throw new common_1.BadRequestException(`Invalid sortBy "${key}". Allowed: ${keys}`);
    }
    const order = normalizeQuerySortOrder(options.sortOrder);
    qb.orderBy(spec.expression, order, spec.nulls);
    if (spec.tiebreakers?.length) {
        for (const t of spec.tiebreakers) {
            qb.addOrderBy(t.expression, t.order, t.nulls);
        }
    }
}
//# sourceMappingURL=query-sort.util.js.map