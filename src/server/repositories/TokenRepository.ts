import { validator } from '#shared/index.ts'
import type { TokenSchema } from '#shared/schemas/tokenSchema.ts'
import { randomBytes } from 'crypto'
import DatabaseRepository2 from './DatabaseRepository2'

export interface TokenRepositoryQueryOptions {
    id?: number | number[]
    type?: string | string[]
    token?: string
    active?: boolean
}

export interface TokenRepositoryGenerateOptions {
    user_id: number
    type?: string
    expires_in_hours?: number
}

export default class TokenRepository extends DatabaseRepository2<'tokens', 'id', TokenRepositoryQueryOptions, TokenSchema> {
    public autoCreatedAt: boolean = true
    public autoUpdatedAt: boolean = false

    constructor(db: TokenRepository['db']) {
        super(db, 'tokens', 'id')
    }

    public query(payload: TokenRepositoryQueryOptions = {}) {
        let qb = super.query(payload as any)

        const options = validator.validate(payload, v => v.object({
            id: v.optional(v.extras.array(v.number()), []),
            type: v.optional(v.extras.array(v.string()), []),
            token: v.optional(v.string()),
            active: v.optional(v.boolean())
        }))

        if (options.id.length) {
            qb = qb.where('id', 'in', options.id)
        }

        if (options.type.length) {
            qb = qb.where('type', 'in', options.type)
        }

        if (options.token) {
            qb = qb.where('token', '=', options.token)
        }

        if (options.active) {
            qb = qb.where('expires_at', '>', new Date().toISOString())
        }

        return qb
    }

    public async findByToken(token: string) {
        return this.findOne({
            token
        })
    }

    public async findActiveToken(value: string) {
        return this.findOne({
            token: value,
            active: true
        })
    }

    async isTokenValid(value: string): Promise<boolean> {
        const token = await this.findByToken(value)

        if (!token) {
            return false
        }

        if (token.expires_at && new Date(token.expires_at) < new Date()) {
            return false
        }

        return true
    }

    async generate(options: TokenRepositoryGenerateOptions) {
        const token = randomBytes(64).toString('hex')

        let expiresAt: string | null = null

        if (options.expires_in_hours) {
            expiresAt = new Date(Date.now() + options.expires_in_hours * 60 * 60 * 1000).toISOString()
        }

        return await this.create({
            user_id: options.user_id,
            token,
            type: options.type || 'auth',
            expires_at: expiresAt ? new Date(expiresAt).toISOString() : undefined,
        })
    }

    async revoke(token: TokenSchema): Promise<boolean> {
        await this.deleteById(token.id)

        return true
    }

    async revokeByToken(value: string): Promise<boolean> {
        const token = await this.findOneOrFail({
            token: value
        })

        return this.revoke(token)
    }

    async cleanup(){
        await this.deleteMany({
            apply: (query) => query.where('expires_at', '<', new Date().toISOString())
        })
    }
}
