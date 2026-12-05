import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration({
    async up(db) {
        await db.schema
            .createTable('users')
            .addColumn('id', 'integer', column => column.primaryKey())
            .addColumn('name', 'varchar(255)')
            .execute()
    },

    async down(db) {
        await db.schema.dropTable('users').execute()
    }
})
