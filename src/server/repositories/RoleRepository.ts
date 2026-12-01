import { validator } from '#shared/index.ts'
import type { RoleSchema } from '#shared/schemas/roleSchema.ts'
import DatabaseRepository2 from './DatabaseRepository2.ts'

export interface RoleRepositoryQueryOptions {
    id?: number | number[]
    search?: string 
    name?: string | string[]
    deleted?: boolean
}

export default class RoleRepository extends DatabaseRepository2<'roles', 'id', RoleRepositoryQueryOptions, RoleSchema> {
    public autoCreatedAt: boolean = true
    public autoUpdatedAt: boolean = true

    constructor(db: RoleRepository['db']) {
        super(db, 'roles', 'id')
    }

    public query(payload: RoleRepositoryQueryOptions = {}) {
        let qb = super.query(payload as any)

        const options = validator.validate(payload, v => v.object({
            id: v.optional(v.extras.array(v.number()), []),
            name: v.optional(v.extras.array(v.string()), []),
            search: v.optional(v.string()),
            deleted: v.optional(v.boolean(), false)
        }))

        if (options.id.length) {
            qb = qb.where('id', 'in', options.id)
        }

        if (options.name.length) {
            qb = qb.where('name', 'in', options.name)
        }

        if (options.search) {
            qb = qb.where(eb => eb.or([
                eb('name', 'like', `%${options.search}%`),
                eb('description', 'like', `%${options.search}%`),
            ]))
        }

        if (options.deleted === false) {
            qb = qb.where('deleted_at', 'is', null)
        }

        if (options.deleted === true) {
            qb = qb.where('deleted_at', 'is not', null)
        }

        return qb
    }

    public async deleteById(id: number): Promise<void> {
        await this.updateById(id, {
            deleted_at: new Date() as Date | string | null
        })
    }

    public async restoreById(id: number): Promise<void> {
        await this.updateById(id, {
            deleted_at: null
        })
    }

    public async cleanup(): Promise<void> {
        const today = new Date() 

        await this.deleteMany({
            apply: (qb) => qb
                .where('deleted_at', 'is not', null)
                .where('deleted_at', '<', today.toISOString())
        })
    }
}
