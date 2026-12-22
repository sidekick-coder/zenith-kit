import path from 'node:path'
import Database from 'better-sqlite3'
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it
} from 'vitest'
import { Kysely, sql, SqliteDialect } from 'kysely'
import MigratorService from './MigratorService.ts'
import MigrationEntity from '#server/entities/MigrationEntity.ts'
import container from '#server/facades/container.ts'
import { LoggerService } from '#shared/index.ts'

describe('MigratorService', () => {
    let db: Kysely<any>
    let migrator: MigratorService

    beforeEach(async () => {
        db = new Kysely({
            dialect: new SqliteDialect({
                database: new Database(':memory:')
            })
        })

        migrator = new MigratorService({
            db,
            logger: LoggerService.disabled(),
            sources: [{
                id: 'fixtures',
                directory: path.resolve(import.meta.dirname, '../../test/fixtures/migrations')
            }]
        })

        await migrator.load()
    })

    afterEach(async () => {
        await db.destroy()
    })

    it('discovers migration fixtures and creates the migrations table', async () => {
        const migrations = await migrator.list()

        expect(migrations.map(migration => migration.name)).toEqual([
            '001_create_users',
            '002_create_posts',
            '003_skip_a_migration'
        ])
        expect(migrations.every(migration => migration.status === 'pending')).toBe(true)

        const tables = await db.introspection.getTables()
        expect(tables.map(table => table.name)).toContain('migrations')
    })

    it('adds status to an existing migrations table and preserves legacy records', async () => {
        await db.schema.dropTable('migrations').execute()
        migrator.migrations = []

        await db.schema
            .createTable('migrations')
            .addColumn('name', 'varchar(255)', column => column.primaryKey())
            .addColumn('module', 'varchar(255)')
            .addColumn('executed_at', 'timestamp', column => column.notNull())
            .execute()

        await db
            .insertInto('migrations')
            .values({
                name: '001_create_users',
                module: 'fixtures',
                executed_at: '2026-01-01 00:00:00'
            })
            .execute()

        await migrator.load()

        const migrations = await migrator.list()
        const users = migrations.find(migration => migration.name === '001_create_users')
        const migrationTable = (await db.introspection.getTables())
            .find(table => table.name === 'migrations')

        expect(migrationTable?.columns.map(column => column.name)).toContain('status')
        expect(users).toMatchObject({
            status: 'executed',
            executedAt: expect.any(Date)
        })
    })

    it('up runs one migration and writes the expected SQLite table and record', async () => {
        const result = await migrator.up()

        expect(result).toHaveLength(1)
        expect(result[0]).toMatchObject({
            name: '001_create_users',
            source: 'fixtures',
            result: 'executed'
        })

        const tables = await db.introspection.getTables()
        expect(tables.map(table => table.name)).toEqual(
            expect.arrayContaining(['migrations', 'users'])
        )
        expect(tables.map(table => table.name)).not.toContain('posts')

        const usersColumns = await sql<{ name: string; type: string }>`
            pragma table_info(users)
        `.execute(db)
        expect(usersColumns.rows.map(column => [column.name, column.type])).toEqual([
            ['id', 'INTEGER'],
            ['name', 'varchar(255)']
        ])

        const users = await db.selectFrom('users').selectAll().execute()
        expect(users).toEqual([{ id: 1, name: 'Alice' }])

        const records = await db.selectFrom('migrations').selectAll().execute()
        expect(records).toHaveLength(1)
        expect(records[0]).toMatchObject({
            name: '001_create_users',
            module: 'fixtures'
        })
        expect(records[0].executed_at).toBeTruthy()
    })

    it('up runs all remaining migrations in order', async () => {
        const result = await migrator.latest()

        expect(result.map(migration => migration.name)).toEqual([
            '001_create_users',
            '002_create_posts',
            '003_skip_a_migration'
        ])
        expect(result.map(migration => migration.result)).toEqual([
            'executed',
            'executed',
            'skipped'
        ])

        const posts = await db.selectFrom('posts').selectAll().execute()
        expect(posts).toEqual([{ id: 1, user_id: 1, title: 'Hello SQLite' }])

        const records = await db
            .selectFrom('migrations')
            .select(['name', 'module', 'status'])
            .orderBy('name')
            .execute()
        expect(records).toEqual([
            { name: '001_create_users', module: 'fixtures', status: 'executed' },
            { name: '002_create_posts', module: 'fixtures', status: 'executed' },
            { name: '003_skip_a_migration', module: 'fixtures', status: 'skipped' }
        ])
    })

    it('records skipped migrations without running their up function', async () => {
        const result = await migrator.latest()

        expect(result[2]).toMatchObject({
            name: '003_skip_a_migration',
            result: 'skipped'
        })

        const migration = (await migrator.list()).find(item => item.name === '003_skip_a_migration')
        expect(migration).toMatchObject({
            status: 'skipped',
            executedAt: expect.any(Date)
        })

        const record = await db
            .selectFrom('migrations')
            .select(['name', 'status'])
            .where('name', '=', '003_skip_a_migration')
            .executeTakeFirst()
        expect(record).toEqual({
            name: '003_skip_a_migration',
            status: 'skipped'
        })
        expect((await db.introspection.getTables()).map(table => table.name)).not.toContain('skipped_table')
    })

    it('keeps supporting legacy named migration exports', async () => {
        const legacyMigrator = new MigratorService({
            logger: LoggerService.disabled(),
            db,
            sources: [{
                id: 'legacy',
                directory: path.resolve(import.meta.dirname, '../../test/fixtures/legacy')
            }]
        })

        await legacyMigrator.load()

        const result = await legacyMigrator.latest()

        expect(result).toHaveLength(1)
        expect(result[0]).toMatchObject({
            name: '001_legacy_users',
            result: 'executed'
        })
        expect((await db.introspection.getTables()).map(table => table.name))
            .toContain('legacy_users')
    })

    it('down rolls back the latest migration and removes its database record', async () => {
        await migrator.latest()

        const result = await migrator.down()

        expect(result).toHaveLength(1)
        expect(result[0]).toMatchObject({
            name: '002_create_posts',
            result: 'executed'
        })

        const tables = await db.introspection.getTables()
        expect(tables.map(table => table.name)).not.toContain('posts')
        expect(tables.map(table => table.name)).toContain('users')

        const records = await db.selectFrom('migrations').selectAll().execute()
        expect(records.map(record => record.name)).toEqual([
            '001_create_users',
            '003_skip_a_migration'
        ])
    })

    it('down with steps rolls back all migrations in reverse order', async () => {
        await migrator.latest()

        const result = await migrator.down(2)

        expect(result.map(migration => migration.name)).toEqual([
            '002_create_posts',
            '001_create_users'
        ])

        const tables = await db.introspection.getTables()
        expect(tables.map(table => table.name)).toEqual(['migrations'])
        expect(await db.selectFrom('migrations').selectAll().execute()).toEqual([
            expect.objectContaining({
                name: '003_skip_a_migration',
                status: 'skipped'
            })
        ])
    })

    it('fresh rolls back and reapplies all migrations', async () => {
        await migrator.latest()

        const result = await migrator.fresh()

        expect(result.map(migration => migration.name)).toEqual([
            '001_create_users',
            '002_create_posts'
        ])
        expect((await db.selectFrom('users').selectAll().execute())).toEqual([
            { id: 1, name: 'Alice' }
        ])
        expect((await db.selectFrom('posts').selectAll().execute())).toEqual([
            { id: 1, user_id: 1, title: 'Hello SQLite' }
        ])
    })

    it('rolls back the migration and record when migrating up fails', async () => {
        await migrator.list()

        const migration = new MigrationEntity({
            name: '004_failed_migration',
            source: 'fixtures',
            filename: '004_failed_migration.ts',
            status: 'pending',
            executedAt: null
        })
        migration.up = async db => {
            await db.schema
                .createTable('failed_users')
                .addColumn('id', 'integer', column => column.primaryKey())
                .execute()

            throw new Error('migration failed')
        }

        await expect(migrator.migrateUp(migration)).rejects.toThrow('migration failed')

        expect((await db.introspection.getTables()).map(table => table.name))
            .not.toContain('failed_users')
        expect(await db
            .selectFrom('migrations')
            .selectAll()
            .where('name', '=', migration.name)
            .execute()).toEqual([])
        expect(migration.status).toBe('pending')
    })

    it('rolls back the migration and record when migrating down fails', async () => {
        await migrator.up()

        const migration = (await migrator.list())
            .find(item => item.name === '001_create_users')

        expect(migration).toBeDefined()
        migration!.down = async db => {
            await db.schema.dropTable('users').execute()

            throw new Error('rollback failed')
        }

        await expect(migrator.migrateDown(migration!)).rejects.toThrow('rollback failed')

        expect((await db.introspection.getTables()).map(table => table.name))
            .toContain('users')
        expect(await db
            .selectFrom('migrations')
            .selectAll()
            .where('name', '=', migration!.name)
            .execute()).toHaveLength(1)
    })

    it('surfaces the error instead of hanging silently when a migration throws inside down()', async () => {
        const errorMigrator = new MigratorService({
            logger: LoggerService.disabled(),
            db,
            sources: [{
                id: 'fixtures-down-error',
                directory: path.resolve(import.meta.dirname, '../../test/fixtures/migrations-down-error')
            }]
        })

        await errorMigrator.load()

        // The fixture's down() reaches through the `migrator` facade, mirroring
        // how real plugin migrations (e.g. zenith-plugin-files entry metas) call
        // back into the global migrator from within their own down() function.
        container.set(MigratorService, errorMigrator)

        try {
            await errorMigrator.latest()

            const migration = (await errorMigrator.list())
                .find(item => item.name === '002_throws_on_down')

            expect(migration).toBeDefined()

            await expect(errorMigrator.migrateDown(migration!)).rejects.toThrow('boom on purpose')

            expect((await db.introspection.getTables()).map(table => table.name))
                .toContain('posts')
            expect(await db
                .selectFrom('migrations')
                .selectAll()
                .where('name', '=', '002_throws_on_down')
                .execute()).toHaveLength(1)
        } finally {
            container.unset(MigratorService)
        }
    })
})
