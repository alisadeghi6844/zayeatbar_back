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
    tiebreakers?: QuerySortClause[];
};
export declare function normalizeQuerySortOrder(order?: string | null): SqlSortOrder;
export declare function applyQuerySortClauses<Entity extends ObjectLiteral>(qb: SelectQueryBuilder<Entity>, clauses: QuerySortClause[]): void;
export type ApplyAllowedQuerySortOptions<Entity extends ObjectLiteral> = {
    sortBy?: string | null;
    sortOrder?: string | null;
    allowedColumns: Record<string, QuerySortAllowedColumn>;
    defaultSort: QuerySortClause[];
};
export declare function applyAllowedQuerySort<Entity extends ObjectLiteral>(qb: SelectQueryBuilder<Entity>, options: ApplyAllowedQuerySortOptions<Entity>): void;
