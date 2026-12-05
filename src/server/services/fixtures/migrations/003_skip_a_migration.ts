import type { Kysely } from 'kysely'

export const skip = true

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable('skipped_table')
        .addColumn('id', 'integer', column => column.primaryKey())
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable('skipped_table').execute()
}
