import fs from 'fs'
import path from 'path'
import { format } from 'date-fns'
import { tryCatch } from '#shared/utils/tryCatch.ts'
import EmmitterService from '#shared/services/EmmitterService.ts'
import LoggerService from '#shared/services/LoggerService.ts'
import type { Kysely } from 'kysely'
import MigrationEntity from '#server/entities/MigrationEntity.ts'
import { orderBy } from 'lodash-es'
import BaseException from '#shared/exceptions/BaseException.ts'

export interface MigrationSource {
    id: string;
    directory: string;
}

export interface MigratorServiceListOptions {
    limit?: number;
    source?: string;
    name?: string | string[];
    status?: 'pending' | 'executed' | 'skipped';
}

interface MigrationResult {
    name: string;
    filename: string;
    source: string | null;
    result: MigrationEntity['status'] | 'failed';
    error?: any;
}

export interface MigratorServiceOptions {
    sources: MigrationSource[];
    db: Kysely<any>;
    debug?: boolean;
    emmitter?: EmmitterService;
    logger?: LoggerService
}

export interface MigratorEvents {
    'migrator:registered': {
        migrator: MigratorService
    }
    'migrator:before-migrate': {
        migrations: MigrationEntity[]
    }
    'migrator:after-migrate': {
        migrations: MigrationEntity[]
    }
    'migrator:before-rollback': {
        migrations: MigrationEntity[]
    }
    'migrator:after-rollback': {
        migrations: MigrationEntity[]
    }

}

export default class MigratorService {
    public static __container_entry_key = 'MigratorService'

    public debug = false
    public emmitter: EmmitterService
    public logger: LoggerService
    public db: Kysely<any>
    public sources: MigrationSource[]

    public migrations: MigrationEntity[] = []

    constructor(options: MigratorServiceOptions) {
        this.debug = options.debug ?? this.debug
        this.emmitter = options.emmitter || new EmmitterService()
        this.logger = options.logger || new LoggerService()
        this.db = options.db
        this.sources = options.sources
    }

    public addSource(source: MigrationSource) {
        this.sources.push(source)
    }

    private async ensureMigrationsTable() {
        await this.db.schema.createTable('migrations')
            .ifNotExists()
            .addColumn('name', 'varchar(255)', (col) => col.primaryKey())
            .addColumn('module', 'varchar(255)') // module will be renamed to source in future versions
            .addColumn('executed_at', 'timestamp', (col) => col.notNull())
            .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('pending'))
            .execute()

        const tables = await this.db.introspection.getTables()
        const migrationsTable = tables.find(table => table.name === 'migrations')
        const hasStatus = migrationsTable?.columns.some(column => column.name === 'status')

        if (!hasStatus) {
            await this.db.schema.alterTable('migrations')
                .addColumn('status', 'varchar(50)', (col) => col.notNull().defaultTo('executed'))
                .execute()
        }
    }

    public async listSource(source: MigrationSource) {

        if (!fs.existsSync(source.directory)) {
            this.logger.warn(`Migration source directory does not exist: ${source.directory}`)

            return []
        }

        const entries = await fs.promises.readdir(source.directory)
        const extensions = ['.js', '.ts', '.mjs', '.mts']

        const items: MigrationEntity[] = []

        for (const entry of entries) {
            if (!extensions.some(ext => entry.endsWith(ext))) continue

            const fullPath = path.join(source.directory, entry)
            const name = path.basename(entry, path.extname(entry))

            const entity = new MigrationEntity({
                name,
                status: 'pending',
                source: source.id,
                filename: fullPath,
                executedAt: null,
            })

            items.push(entity)
        }

        return items
    }

    public async load(): Promise<void> {
        await this.ensureMigrationsTable()

        let items = [] as MigrationEntity[]

        for await (const source of this.sources) {
            const migrations = await this.listSource(source)

            items.push(...migrations)
        }

        // Get executed migrations from database
        const executed = await this.db
            .selectFrom('migrations')
            .selectAll()
            .execute()

        for (const e of executed) {
            const m = items.find(m => m.name === e.name)

            if (!m) continue

            m.status = e.status || 'executed'
            m.executedAt = new Date(e.executed_at)
        }

        items = orderBy(items, ['source', 'name'], ['asc', 'asc'])

        this.migrations = items
    }

    public async list(filters?: MigratorServiceListOptions) {
        let items = this.migrations

        if (filters?.source) {
            items = items.filter(m => m.source === filters.source)
        }

        if (filters?.name) {
            const names = Array.isArray(filters.name) ? filters.name : [filters.name]

            items = items.filter(m => names.includes(m.name))
        }

        if (filters?.status) {
            items = items.filter(m => m.status === filters.status)
        }

        if (filters?.limit) {
            items = items.slice(0, filters.limit)
        }

        return items
    }

    public async migrateUp(migration: MigrationEntity): Promise<void> {
        const trx = await this.db.startTransaction().execute()

        const [error] = await tryCatch(async () => {
            const status = await migration.up(trx)
            const executedAt = new Date()

            await trx
                .insertInto('migrations')
                .values({
                    name: migration.name,
                    module: migration.source,
                    status,
                    executed_at: format(executedAt, 'yyyy-MM-dd HH:mm:ss'),
                })
                .execute()

            await trx.commit().execute()

            migration.status = status
            migration.executedAt = executedAt
        })

        if (error) {
            await trx.rollback().execute()

            throw error
        }

        if (this.debug) {
            this.logger.debug(`up ${migration.name}`, migration)
        }
    }

    public async migrateDown(migration: MigrationEntity): Promise<void> {
        const trx = await this.db.startTransaction().execute()

        const [error] = await tryCatch(async () => {
            await migration.down(trx)

            await trx
                .deleteFrom('migrations')
                .where('name', '=', migration.name)
                .where('module', '=', migration.source)
                .execute()

            await trx.commit().execute()

            migration.status = 'pending'
            migration.executedAt = null
        })

        if (error) {
            this.logger.error(`Error rolling back migration ${migration.name}:`, error)
            await trx.rollback().execute()

            throw error
        }

        if (this.debug) {
            this.logger.debug(`down ${migration.name}`, migration)
        }
    }

    private async migrateFile(filename: string): Promise<MigrationResult> {
        const migrations = await this.list()
        const migration = migrations.find(m => m.filename === filename)

        if (!migration) {
            return {
                name: path.basename(filename, path.extname(filename)),
                filename: filename,
                source: null,
                result: 'failed',
                error: new Error(`Migration ${filename} not found`)
            }
        }

        if (migration.status !== 'pending') {
            return {
                name: migration.name,
                filename: migration.filename,
                source: migration.source,
                result: migration.status,
            }
        }

        const [error] = await tryCatch(() => this.migrateUp(migration))

        if (error) {
            return {
                name: migration.name,
                filename: migration.filename,
                source: migration.source,
                result: 'failed',
                error
            }
        }

        return {
            name: migration.name,
            filename: migration.filename,
            source: migration.source,
            result: migration.status
        }
    }

    private async rollbackFile(filename: string): Promise<MigrationResult> {
        const migrations = await this.list()
        const migration = migrations.find(m => m.filename === filename)

        if (!migration) {
            return {
                name: path.basename(filename, path.extname(filename)),
                filename: filename,
                source: null,
                result: 'failed',
                error: `Migration ${filename} not found`
            }
        }

        if (!migration.executedAt) {
            return {
                name: migration.name,
                filename: migration.filename,
                source: migration.source,
                result: migration.status
            }
        }

        const previousStatus = migration.status

        const [error] = await tryCatch(() => this.migrateDown(migration))

        if (error) {
            return {
                name: migration.name,
                filename: migration.filename,
                source: migration.source,
                result: 'failed',
                error
            }
        }

        return {
            name: migration.name,
            filename: migration.filename,
            source: migration.source,
            result: previousStatus
        }
    }

    public async migrate(filters: MigratorServiceListOptions & { steps?: number } = {}): Promise<MigrationResult[]> {
        let migrations = await this.list(filters)

        migrations = migrations.filter(m => m.status === 'pending')

        migrations.sort((a, b) => a.name.localeCompare(b.name))

        if (filters.steps !== undefined) {
            migrations = migrations.slice(0, filters.steps)
        }

        if (migrations.length === 0) {
            return []
        }

        await this.emmitter.emitAndWait('migrator:before-migrate', {
            migrations: migrations.map(m => m.name)
        })

        const results: MigrationResult[] = []

        for (const migration of migrations) {
            const result = await this.migrateFile(migration.filename)

            results.push(result)

            // Stop on first failure
            if (result.result === 'failed') {
                break
            }
        }

        await this.emmitter.emitAndWait('migrator:after-migrate', {
            migrations: migrations,
            results
        })

        return results
    }

    public async rollback(filters: MigratorServiceListOptions & { steps?: number } = {}): Promise<MigrationResult[]> {
        let migrations = await this.list(filters)

        migrations = migrations.filter(m => m.status === 'executed')

        migrations.sort((a, b) => b.name.localeCompare(a.name))

        if (filters.steps !== undefined) {
            migrations = migrations.slice(0, filters.steps)
        }

        if (migrations.length === 0) {
            return []
        }

        await this.emmitter.emitAndWait('migrator:before-rollback', {
            migrations: migrations.map(m => m.name)
        })

        const results: MigrationResult[] = []

        for (const migration of migrations) {
            const result = await this.rollbackFile(migration.filename)

            results.push(result)

            // Stop on first failure
            if (result.result === 'failed') {
                break
            }
        }

        await this.emmitter.emitAndWait('migrator:after-rollback', {
            migrations: migrations.map(m => m.name)
        })

        return results
    }

    public async up(steps: number = 1, filters: MigratorServiceListOptions = {}): Promise<MigrationResult[]> {
        return this.migrate({
            ...filters,
            steps
        })
    }

    public async down(steps: number = 1, filters: MigratorServiceListOptions = {}): Promise<MigrationResult[]> {
        return this.rollback({
            ...filters,
            steps
        })
    }

    public async latest(filters: MigratorServiceListOptions = {}): Promise<MigrationResult[]> {
        return this.migrate(filters)
    }

    public async latestOrFail(filters: MigratorServiceListOptions = {}): Promise<MigrationResult[]> {
        const results = await this.latest(filters)

        const failed = results.find(r => r.result === 'failed')

        if (failed) {
            throw failed.error || new BaseException(`Migration failed: ${failed.name}`)
        }

        return results
    }

    public async fresh(filters: MigratorServiceListOptions & { steps?: number } = {}): Promise<MigrationResult[]> {
        const downResults = await this.rollback(filters)

        if (downResults.some(r => r.result === 'failed')) {
            return downResults
        }

        const upResults = await this.migrate(filters)

        return upResults
    }
}

