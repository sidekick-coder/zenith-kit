import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration({
    async up(db) {
        await db.schema.createTable('permissions')
            .addColumn('id', 'integer', col => col.primaryKey().autoIncrement())
            .addColumn('name', 'varchar(255)', col => col.notNull())
            .addColumn('description', 'text')
            .addColumn('origin', 'varchar(50)', col => col.notNull().defaultTo('custom'))
            .addColumn('subject', 'varchar(255)', col => col.notNull())
            .addColumn('action', 'varchar(255)', col => col.notNull())
            .addColumn('conditions', 'text')
            .execute()

        await db.schema.createTable('permissions_assignments')
            .addColumn('id', 'integer', col => col.primaryKey().autoIncrement())
            .addColumn(
                'permission_id',
                'integer',
                col => col
                    .notNull()
                    .references('permissions.id')
                    .onDelete('cascade')
            )
            .addColumn('assignable_type', 'varchar(50)', col => col.notNull())
            .addColumn('assignable_id', 'varchar(255)', col => col.notNull())
            .execute()
    },

    async down(db) {
        await db.schema.dropTable('permissions_assignments').execute()
        await db.schema.dropTable('permissions').execute()
    }
})


