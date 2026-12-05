import { defineMigration } from '#server/utils/defineMigration.ts'
import migrator from '#server/facades/migrator.ts'

// Mirrors the zenith-plugin-files entry metas migration, which queries
// `migrator.list()` (the global facade) from inside its own down() before
// throwing, to reproduce a migration author triggering an error on purpose.
export default defineMigration({
    async up(db) {
        await db.schema
            .createTable('posts')
            .addColumn('id', 'integer', column => column.primaryKey())
            .execute()
    },

    async down(db) {
        await migrator.list()

        await db.schema.dropTable('posts').execute()

        throw new Error('boom on purpose')
    }
})
