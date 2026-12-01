import type { Selectable } from 'kysely'
import BaseException from '#shared/exceptions/BaseException.ts'
import { now, type SelectBuilder } from '#server/queries/common.ts'
import { set } from 'lodash-es'
import type { DatabaseContract } from '#server/contracts/database.ts'
import type DatabaseGateway from '#server/gateways/DatabaseGateway.ts'

interface Pagination<T = any> {
    items: T[]
    page: number
    per_page: number
    total: number
    total_pages: number
}

interface QueryOptions<T extends keyof DatabaseContract = keyof DatabaseContract> {
    qb?: SelectBuilder<T>
    apply?: (qb: SelectBuilder<T>) => SelectBuilder<T>
}


interface FindManyOptions<T extends keyof DatabaseContract = keyof DatabaseContract> extends QueryOptions<T> {
    limit?: number
    offset?: number
    orderBy?: string | string[]
    orderDirection?: 'asc' | 'desc' | ('asc' | 'desc')[]
}

interface PaginateOptions<T extends keyof DatabaseContract = keyof DatabaseContract> extends QueryOptions<T> {
    page?: number
    limit?: number
    orderBy?: FindManyOptions['orderBy']
    orderDirection?: FindManyOptions['orderDirection']
}

interface DeleteManyOptions<T extends keyof DatabaseContract = keyof DatabaseContract> extends QueryOptions<T> {
    limit?: number
}

export default class DatabaseRepository2<
    TTable extends keyof DatabaseContract,
    TPrimaryKey extends keyof Selectable<DatabaseContract[TTable]>,
    TOptions extends Record<string, any> = Record<string, any>,
    TEntity = Selectable<DatabaseContract[TTable]>
> {
    public autoCreatedAt = false
    public autoUpdatedAt = false

    public db: DatabaseGateway<DatabaseContract>
    public table: TTable
    public primaryKey: TPrimaryKey

    constructor(db: DatabaseGateway<DatabaseContract>, table: TTable, primaryKey: TPrimaryKey) {
        this.db = db
        this.table = table
        this.primaryKey = primaryKey
    }

    public serialize(row: Selectable<DatabaseContract[TTable]>): TEntity {
        return row as any
    }

    public normalizeSqlite(data: Partial<TEntity>): Record<string, any> {
        const normalized: Record<string, any> = {}

        for (const [key, value] of Object.entries(data)) {
            if (value === undefined) {
                continue
            }

            if (typeof value === 'boolean') {
                normalized[key] = value ? 1 : 0
                continue
            }

            if (value instanceof Date) {
                normalized[key] = value.toISOString()
                continue
            }

            normalized[key] = value
        }

        return normalized
    }

    public normalize(data: Partial<TEntity>): Record<string, any> {
        if (this.db._dialect_identifier === 'sqlite' || this.db._dialect_identifier === 'memory') {
            return this.normalizeSqlite(data)
        }

        return data
    }

    public query(options?: QueryOptions<TTable> & TOptions) {
        let qb = options?.qb || (this.db.selectFrom(this.table) as any as SelectBuilder<TTable>)

        if (options?.apply) {
            qb = options.apply(qb)
        }

        return qb as SelectBuilder<TTable>
    }

    async count(options?: QueryOptions<TTable> & TOptions): Promise<number> {
        let qb = this.query(options as any) as any

        qb = qb.select((eb: any) => eb.fn.countAll().as('count'))

        const result = await qb.executeTakeFirstOrThrow()

        return Number(result.count)
    }

    async findMany(options?: FindManyOptions<TTable> & TOptions): Promise<TEntity[]> {
        let qb = this.query(options) as any

        qb = qb.selectAll()

        if (options?.limit !== undefined) {
            qb = qb.limit(options.limit)
        }

        if (options?.offset !== undefined) {
            qb = qb.offset(options.offset)
        }

        if (options?.orderBy) {
            const orderBy = Array.isArray(options.orderBy) ? options.orderBy : [options.orderBy]
            const orderDirection = Array.isArray(options.orderDirection) ? options.orderDirection : [options.orderDirection ?? 'asc']

            orderBy.forEach((ob, index) => {
                qb = qb.orderBy(ob, orderDirection[index] || 'asc')
            })
        }

        const rows = await qb.execute()

        return rows.map((row: any) => this.serialize(row))
    }

    async findOne(options?: Omit<FindManyOptions<TTable> & TOptions, 'limit'>): Promise<TEntity | null> {
        const result = await this.findMany({
            ...options,
            limit: 1
        } as any)

        if (result.length === 0) {
            return null
        }

        return result[0]
    }

    async findOneOrFail(options?: Omit<FindManyOptions<TTable> & TOptions, 'limit'>): Promise<TEntity> {
        const item = await this.findOne(options)

        if (!item) {
            throw new BaseException('Item not found', 404)
        }

        return item
    }

    async findById(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey], options?: TOptions): Promise<TEntity | null> {
        let qb = this.query(options as any) as any

        qb = qb.selectAll()

        qb = qb.where(this.primaryKey, '=', id)

        const row = await qb.executeTakeFirst()

        if (!row) {
            return null
        }

        return this.serialize(row)
    }

    async findByIdOrFail(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey], options?: TOptions): Promise<TEntity> {
        const item = await this.findById(id, options)

        if (!item) {
            throw new BaseException('Item not found', 404)
        }

        return item
    }

    public async paginate(options?: PaginateOptions<TTable> & TOptions): Promise<Pagination<TEntity>> {
        const page = options?.page ?? 1
        const offset = (page - 1) * (options?.limit ?? 10)
        const limit = options?.limit ?? 10

        const findAllOptions = {
            ...options,
            limit,
            offset
        }

        const countOptions = { ...options }

        const [items, totalItems] = await Promise.all([
            this.findMany(findAllOptions as any),
            this.count(countOptions as any)
        ])

        return {
            items,
            page,
            per_page: limit,
            total: totalItems,
            total_pages: Math.ceil(totalItems / limit)
        }
    }

    protected async beforeCreate(data: Partial<TEntity>): Promise<Partial<TEntity>> {
        return data
    }

    // @ts-expect-error ignore non used parameter it will be used by the child class
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected async afterCreate(data: TEntity): Promise<void> { }

    public async create(payload: Partial<TEntity>): Promise<TEntity> {
        if (this.autoCreatedAt) {
            set(payload, 'created_at', new Date())
        }

        if (this.autoUpdatedAt) {
            set(payload, 'updated_at', new Date())
        }

        payload = await this.beforeCreate(payload)

        const data = this.normalize(payload)

        const result = await this.db.insertInto(this.table)
            .values(data as any)
            .returningAll()
            .executeTakeFirst()

        const item = this.serialize(result as any)

        await this.afterCreate(item)

        return item
    }

    protected async beforeCreateMany(data: Partial<TEntity>[]): Promise<Partial<TEntity>[]> {
        return data
    }

    protected async afterCreateMany(data: TEntity[]): Promise<TEntity[]> {
        return data
    }

    public async createMany(payload: Partial<TEntity>[]) {
        if (this.autoCreatedAt) {
            payload.forEach(item => set(item, 'created_at', new Date()))
        }

        if (this.autoUpdatedAt) {
            payload.forEach(item => set(item, 'updated_at', new Date()))
        }

        payload = await this.beforeCreateMany(payload)

        const data = payload.map(item => this.normalize(item))

        const result = await this.db
            .insertInto(this.table)
            .values(data as any)
            .returningAll()
            .execute()

        const items = result.map((row: any) => this.serialize(row))

        await this.afterCreateMany(items)

        return items
    }

    // @ts-expect-error ignore non used parameter it will be used by the child class
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected async beforeUpdate(data: Partial<TEntity>, id: Selectable<DatabaseContract[TTable]>[TPrimaryKey]): Promise<Partial<TEntity>> {
        return data
    }

    protected async afterUpdate(data: TEntity): Promise<TEntity> {
        return data
    }

    public async updateById(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey], payload: Partial<TEntity>) {
        if (this.autoUpdatedAt) {
            set(payload, 'updated_at', now())
        }

        payload = await this.beforeUpdate(payload, id)

        const row: any = await this.findByIdOrFail(id)

        const data = this.normalize(payload)

        let qb = this.db.updateTable(this.table as any) as any

        qb = qb.set(data)
            .where(this.primaryKey, '=', row[this.primaryKey])
            .returningAll()

        const updated = await qb.executeTakeFirst()

        await this.afterUpdate(updated)
    }

    // @ts-expect-error ignore non used parameter it will be used by the child class
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected async beforeDelete(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey]): Promise<void> {

    }

    // @ts-expect-error ignore non used parameter it will be used by the child class
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected async afterDelete(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey]): Promise<void> {

    }

    public async deleteById(id: Selectable<DatabaseContract[TTable]>[TPrimaryKey]) {
        await this.beforeDelete(id)

        const row: any = await this.findByIdOrFail(id)

        let qb = this.db.deleteFrom(this.table as any) as any

        qb = qb.where(this.primaryKey, '=', row[this.primaryKey])

        await qb.executeTakeFirst()

        await this.afterDelete(id)
    }

    protected beforeDeleteMany(options?: DeleteManyOptions & TOptions) {
        return options

    }

    // @ts-expect-error ignore non used parameter it will be used by the child class
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected afterDeleteMany(options?: DeleteManyOptions & TOptions): Promise<void> | void {

    }

    async deleteMany(options?: DeleteManyOptions & TOptions) {
        options = this.beforeDeleteMany(options)

        const deleteOptions = {
            ...options,
            qb: this.db.deleteFrom(this.table as any)
        }


        let qb = this.query(deleteOptions as any) as any

        if (options?.limit) {
            qb = qb.limit(options.limit)
        }

        await qb.execute()

        await this.afterDeleteMany(options)
    }
}
