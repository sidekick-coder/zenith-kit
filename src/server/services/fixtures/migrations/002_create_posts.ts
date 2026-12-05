import type { Kysely } from 'kysely'

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable('posts')
        .addColumn('id', 'integer', column => column.primaryKey().autoIncrement())
        .addColumn('user_id', 'integer', column => column.notNull().references('users.id'))
        .addColumn('title', 'varchar(255)', column => column.notNull())
        .execute()

    await db
        .insertInto('posts')
        .values({
            user_id: 1,
            title: 'Hello SQLite'
        })
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable('posts').execute()
}
