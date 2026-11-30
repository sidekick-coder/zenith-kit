import emmitter from '#server/facades/emmitter.ts'
import hasher from '#server/facades/hasher.ts'
import { UserEntity } from '@sidekick-coder/zenith-kit/shared'
import { validator } from '#shared/index.ts'
import type { Selectable } from 'kysely'
import DatabaseRepository2 from './DatabaseRepository2.ts'
import type { DatabaseContract } from '#server/contracts/DatabaseContract.ts'
import UserMetaRepository from './UserMetaRepository.ts'
import TokenRepository from './TokenRepository.ts'
import { BaseException } from '@sidekick-coder/zenith-kit/shared'

export interface UserRepositoryQueryOptions {
    id?: number | number[]
    search?: string
    email?: string
    username?: string
    uuid?: string
    showDeleted?: boolean
}

export interface UserRepositoryEvents {
    'user:created': {
        user: UserEntity
    }
    'user:updated': {
        user: UserEntity
    }
    'user:deleted': {
        user: UserEntity
    }
}

export default class UserRepository extends DatabaseRepository2<"users", "id", UserRepositoryQueryOptions, UserEntity> {
    public static __container_entry_key = 'UserRepository'
    public autoCreatedAt = true
    public autoUpdatedAt = true

    public metas: UserMetaRepository
    public tokens: TokenRepository

    constructor(db: UserRepository['db'], metas?: UserMetaRepository) {
        super(db, 'users', 'id')

        this.metas = metas || new UserMetaRepository(db)
        this.tokens = new TokenRepository(db)
    }

    public serialize(row: Selectable<DatabaseContract['users']>): UserEntity {
        return UserEntity.from(row)
    }

    public async hashUserPasswordIfDefined(data: Partial<UserEntity>) {
        if (data.password) {
            data.password = await hasher.hash(data.password)
        }
    }

    protected async beforeCreate(data: Partial<UserEntity>) {
        await this.hashUserPasswordIfDefined(data)

        return data
    }

    protected async beforeCreateMany(data: Partial<UserEntity>[]): Promise<Partial<UserEntity>[]> {
        for (const item of data) {
            await this.hashUserPasswordIfDefined(item)
        }

        return data
    }

    protected async beforeUpdate(data: Partial<UserEntity>) {
        await this.hashUserPasswordIfDefined(data)

        return data
    }

    protected async afterCreate(data: UserEntity): Promise<void> {
        emmitter.emit('user:created', {
            user: data
        })
    }

    public query(payload: UserRepositoryQueryOptions = {}) {
        let query = super.query(payload)

        const options = validator.validate(payload, v => v.object({
            id: v.optional(v.extras.array(v.number()), []),
            search: v.optional(v.string()),
            email: v.optional(v.string()),
            username: v.optional(v.string()),
            uuid: v.optional(v.string()),
            showDeleted: v.optional(v.boolean()),
        }))

        if (!options.showDeleted) {
            query = query.where('deleted_at', 'is', null)
        }

        if (options.search) {
            query = query.where((eb: any) => eb.or([
                eb('name', 'like', `%${options.search}%`),
                eb('username', 'like', `%${options.search}%`),
                eb('email', 'like', `%${options.search}%`),
            ]))
        }

        // Apply options
        if (options?.email) {
            query = query.where('email', '=', options.email)
        }

        if (options?.username) {
            query = query.where('username', 'like', `%${options.username}%`)
        }

        if (options.uuid) {
            query = query.where((eb) => eb.or([
                eb('email', '=', options.uuid!),
                eb('username', '=', options.uuid!),
            ]))
        }

        if (options.id.length) {
            query = query.where('id', 'in', options.id)
        }

        return query
    }

    public async verify(user: UserEntity): Promise<UserEntity> {
        await this.updateById(user.id, {
            verified_at: new Date() as Date | string | null
        })

        user.verified_at = new Date().toISOString()

        return user
    }

    public async verifyById(id: number): Promise<UserEntity> {
        const user = await this.findByIdOrFail(id)

        return this.verify(user)
    }

    public async verifyByToken(value: string): Promise<UserEntity> {
        const token = await this.tokens.findActiveToken(value)

        if (!token || token.type !== 'email_verification') {
            throw new BaseException('Invalid token', 400)
        }

        const user = await this.findByIdOrFail(token.user_id)

        return this.verify(user)
    }

    public async unverify(user: UserEntity): Promise<UserEntity> {
        await this.updateById(user.id, {
            verified_at: null
        })

        user.verified_at = null

        return user
    }

    public async unverifyById(id: number): Promise<UserEntity> {
        const user = await this.findByIdOrFail(id)

        return this.unverify(user)
    }
}
