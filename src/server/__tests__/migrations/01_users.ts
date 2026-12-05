import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration({
    async up(db) {
        return db.schema.createTable('users')
            .addColumn('id', 'integer', col => col.primaryKey())
            .addColumn('name', 'varchar(255)')
            .addColumn('username', 'varchar(255)', col => col.notNull())
            .addColumn('email', 'varchar(255)', col => col.notNull())
            .addColumn('password', 'text', col => col.notNull())
            .addColumn('verified_at', 'timestamp')
            .addColumn('created_at', 'timestamp')
            .addColumn('updated_at', 'timestamp')
            .addColumn('deleted_at', 'timestamp')
            .execute()
    },

    async down(db) {
        return db.schema.dropTable('users').execute()
    }
})
