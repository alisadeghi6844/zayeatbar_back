import { BadRequestException } from '@nestjs/common';
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

export type SqlSortOrder = 'ASC' | 'DESC';

export type QuerySortClause = {
  expression: string;
  order: SqlSortOrder;
  nulls?: 'NULLS FIRST' | 'NULLS LAST';
};

export type QuerySortAllowedColumn = {
  expression: string;
  nulls?: 'NULLS FIRST' | 'NULLS LAST';
  /** Applied after the primary column when this sortBy key is used. */
  tiebreakers?: QuerySortClause[];
};

/**
 * Normalizes `asc` / `desc` (any case). Defaults to DESC when `order` is empty.
 */
export function normalizeQuerySortOrder(order?: string | null): SqlSortOrder {
  if (order === undefined || order === null || String(order).trim() === '') {
    return 'DESC';
  }
  const u = String(order).trim().toUpperCase();
  if (u === 'ASC') return 'ASC';
  if (u === 'DESC') return 'DESC';
  throw new BadRequestException('sortOrder must be asc or desc');
}

/**
 * Applies an ORDER BY chain (first clause uses orderBy, rest addOrderBy).
 */
export function applyQuerySortClauses<Entity extends ObjectLiteral>(
  qb: SelectQueryBuilder<Entity>,
  clauses: QuerySortClause[],
): void {
  if (!clauses.length) {
    return;
  }
  qb.orderBy(clauses[0].expression, clauses[0].order, clauses[0].nulls);
  for (let i = 1; i < clauses.length; i++) {
    const c = clauses[i];
    qb.addOrderBy(c.expression, c.order, c.nulls);
  }
}

export type ApplyAllowedQuerySortOptions<Entity extends ObjectLiteral> = {
  sortBy?: string | null;
  sortOrder?: string | null;
  /** API field name → SQL expression. Unknown keys are rejected (no raw SQL from client). */
  allowedColumns: Record<string, QuerySortAllowedColumn>;
  /** Used when sortBy is omitted or blank. */
  defaultSort: QuerySortClause[];
};

/**
 * Whitelist-based sort for TypeORM query builders. Re-use per resource by passing a different `allowedColumns` map.
 */
export function applyAllowedQuerySort<Entity extends ObjectLiteral>(
  qb: SelectQueryBuilder<Entity>,
  options: ApplyAllowedQuerySortOptions<Entity>,
): void {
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
    throw new BadRequestException(`Invalid sortBy "${key}". Allowed: ${keys}`);
  }

  const order = normalizeQuerySortOrder(options.sortOrder);
  qb.orderBy(spec.expression, order, spec.nulls);
  if (spec.tiebreakers?.length) {
    for (const t of spec.tiebreakers) {
      qb.addOrderBy(t.expression, t.order, t.nulls);
    }
  }
}
