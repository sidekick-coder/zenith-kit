import type { Kysely } from 'kysely'

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable('legacy_users')
        .addColumn('id', 'integer', column => column.primaryKey())
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable('legacy_users').execute()
}
