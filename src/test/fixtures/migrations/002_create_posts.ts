import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration(db => ({
    async up() {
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
    },

    async down() {
        await db.schema.dropTable('posts').execute()
    }
}))
