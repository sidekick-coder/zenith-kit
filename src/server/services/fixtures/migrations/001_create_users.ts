import type { Kysely } from 'kysely'

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable('users')
        .addColumn('id', 'integer', column => column.primaryKey().autoIncrement())
        .addColumn('name', 'varchar(255)', column => column.notNull())
        .execute()

    await db
        .insertInto('users')
        .values({ name: 'Alice' })
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable('users').execute()
}
