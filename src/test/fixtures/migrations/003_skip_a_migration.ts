import { defineMigration } from '#server/utils/defineMigration.ts'

export default defineMigration({
    skip: true,
    async up(db) {
        await db.schema
            .createTable('skipped_table')
            .addColumn('id', 'integer', column => column.primaryKey())
            .execute()
    }
})
