import { validator } from '#shared/index.ts'
import DatabaseRepository2  from './DatabaseRepository2'

export interface UserMetaRepositoryQueryOptions {
    id?: number | number[]
    user_id?: number | number[]
}

export default class UserMetaRepository extends DatabaseRepository2<"user_metas", "id", UserMetaRepositoryQueryOptions> {
    public static __container_entry_key = 'UserRepository'
    public autoCreatedAt = true
    public autoUpdatedAt = true

    constructor(db: UserMetaRepository['db']) {
        super(db, 'user_metas', 'id')
    }

    public query(payload: UserMetaRepositoryQueryOptions = {}) {
        let query = super.query(payload)

        const options = validator.validate(payload, v => v.object({
            id: v.optional(v.extras.array(v.number()), []),
            user_id: v.optional(v.extras.array(v.number()), [])
        }))

        if (options.id.length) {
            query = query.where('id', 'in', options.id)
        }

        if (options.user_id.length) {
            query = query.where('user_id', 'in', options.user_id)
        }

        return query
    }
}
