import type HasherService from './HasherService.ts'
import UserEntity from '#shared/entities/UserEntity.ts'
import type UserRepository from '#server/repositories/UserRepository.ts'
import type AuthNotifyService from './AuthNotifyService.ts'
import config from '#server/facades/config.ts'
import { BaseException } from '#shared/index.ts'
import { makeUrl } from '#server/utils/makeUrl.ts'
import type AuthTokenService from './AuthTokenService.ts'
import ms from 'ms'
import { AuthTokenStatelessService } from './AuthTokenStatelessService.ts'

export interface AuthEvents {
    'auth:registered': {
        auth: AuthService
    }
}

export interface LoginCredentials {
    uuid: string
    password: string
}

export interface RegisterCredentials {
    username: string
    email: string
    password: string
}

export interface AuthResult {
    user: UserEntity | null
    token?: string
    success: boolean
    message: string
}

export default class AuthService {
    public static __container_entry_key = 'AuthService'

    public hasher: HasherService
    public users: UserRepository
    public tokens: AuthTokenService
    public notifyer: AuthNotifyService | null = null

    constructor() {
        this.tokens = new AuthTokenStatelessService()
    }

    public static create() {
        return new AuthService()
    }

    public setHasher(hasher: HasherService) {
        this.hasher = hasher
        return this
    }

    public setUserRepository(users: UserRepository) {
        this.users = users
        return this
    }

    public setTokenService(tokens: AuthTokenService) {
        this.tokens = tokens
        return this
    }

    public setNotifyer(notifyer: AuthNotifyService) {
        this.notifyer = notifyer
        return this
    }

    async login(credentials: LoginCredentials): Promise<AuthResult> {
        const { uuid, password } = credentials

        const user = await this.users.findOne({
            uuid: uuid,
        })

        if (!user) {
            return {
                user: null,
                success: false,
                message: $t('Invalid credentials')
            }
        }


        if (!user.verified_at) {
            return {
                user: null,
                success: false,
                message: $t('Please verify your email before logging in')
            }
        }

        const passwordMatches = await this.hasher.compare(password, user.password)

        if (!passwordMatches) {
            return {
                user: null,
                success: false,
                message: $t('Invalid credentials')
            }
        }

        const expires = config.get('auth.token_expires', '7d')

        const expiresAt = new Date(Date.now() + ms(expires))

        const token = await this.tokens.generate({
            type: 'access',
            user_id: String(user.id),
            expires_at: expiresAt,
        })

        return {
            user,
            token: token.value,
            success: true,
            message: $t('Login successful')
        }
    }

    async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return this.hasher.compare(plainPassword, hashedPassword)
    }

    async hashPassword(password: string): Promise<string> {
        return this.hasher.hash(password)
    }

    async authenticate(tokenValue?: string | null) {
        if (!tokenValue) {
            return null
        }

        const token = await this.tokens.verify(tokenValue)

        if (!token) {
            return null
        }

        return await this.users.findById(Number(token.user_id))
    }

    public async sendVerificationEmail(user: UserEntity): Promise<void> {
        if (!this.notifyer) {
            throw new BaseException('Email notifyer is set', 500)
        }

        const expiresAt = new Date(Date.now() + ms('1d')) // Token expires in 1 day

        const token = await this.tokens.generate({
            user_id: String(user.id),
            type: 'verify-email',
            expires_at: expiresAt
        })
        
        // api request url for email verification
        const url = makeUrl('/api/auth/verify-email', {
            query: {
                token: token.value
            }
        })

        await this.notifyer.sendEmailVerification({
            user,
            url
        })
    }

    public async sendPasswordResetEmail(user: UserEntity): Promise<void> {
        if (!this.notifyer) {
            throw new BaseException('Email notifyer is set', 500)
        }

        const expiresAt = new Date(Date.now() + ms('1h')) // Token expires in 1 hour

        const token = await this.tokens.generate({
            user_id: String(user.id),
            type: 'reset-password',
            expires_at: expiresAt
        })
        
        // page url for password reset
        const url = makeUrl('/auth/reset-password', {
            query: {
                token: token.value
            }
        })

        await this.notifyer.sendPasswordReset({
            user,
            url
        })
    }

    async register(credentials: RegisterCredentials) {
        const registrationEnabled = config.get('auth.enable_registration', false)
        const verificationEnabled = config.get('auth.enable_email_verification', false)

        if (!registrationEnabled) {
            throw new BaseException('Registration is disabled', 403)
        }

        const { username, email, password } = credentials

        const exists = await this.users.findOne({
            apply: q => q.where(eb => eb.or([
                eb('email', '=', email),
                eb('username', '=', username),
            ]))
        })

        if (exists) {
            throw new BaseException('User already exists with this email or username', 400)
        }

        const data = {
            name: username,
            username,
            email,
            password: password,
            verified_at: new Date() as Date | string | null
        }

        if (verificationEnabled && !this.notifyer) {
            throw new BaseException('Email verification is enabled but no notifyer is set', 500)
        }

        if (verificationEnabled) {
            data.verified_at = null
        }

        const user = await this.users.create(data)

        if (verificationEnabled) {
            await this.sendVerificationEmail(user)
        }

        return user
    }


    async logout(value: string) {
        return this.tokens.revoke(value)
    }

    public async verify(value: string): Promise<UserEntity> {
        const token = await this.tokens.verify(value)

        if (!token || token.type !== 'verify-email') {
            throw new BaseException('Invalid or expired token', 400)
        }

        return this.users.verifyById(Number(token?.user_id))
    }

    public async resetPassword(tokenValue: string, newPassword: string) {
        const token = await this.tokens.verify(tokenValue)

        if (!token || token.type !== 'reset-password') {
            throw new BaseException('Invalid or expired token', 400)
        }

        const userId = Number(token.user_id)

        await this.users.updateById(userId, {
            password: newPassword
        })

        await this.tokens.revoke(tokenValue)
    }

}
