import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration({
    async up(db) {
        await db.schema
            .createTable('users')
            .addColumn('id', 'integer', column => column.primaryKey().autoIncrement())
            .addColumn('name', 'varchar(255)', column => column.notNull())
            .execute()

        await db
            .insertInto('users')
            .values({ name: 'Alice' })
            .execute()
    },

    async down(db) {
        await db.schema.dropTable('users').execute()
    }
})
