import { sql } from 'kysely'
import type { Selectable, SelectQueryBuilder, ExpressionBuilder as KExpressionBuilder } from 'kysely'
import db from '#server/facades/database.ts'
import type { DatabaseContract } from '#server/contracts/database.ts'

export type SelectBuilder<T extends keyof DatabaseContract> = SelectQueryBuilder<DatabaseContract, T, Selectable<DatabaseContract[T]>>
export type InsertBuilder<T extends keyof DatabaseContract> = ReturnType<typeof db.insertInto<T>>
export type UpdateBuilder<T extends keyof DatabaseContract> = ReturnType<typeof db.updateTable<T>>
export type DeleteBuilder<T extends keyof DatabaseContract> = ReturnType<typeof db.deleteFrom<T>>
export type ExpressionBuilder<T extends keyof DatabaseContract> = KExpressionBuilder<DatabaseContract, T>

export const now = () => sql<string>`CURRENT_TIMESTAMP`
