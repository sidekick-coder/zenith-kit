import type HasherService from './HasherService.ts'
import type TokenRepository from '#server/repositories/TokenRepository.ts'
import UserEntity from '#shared/entities/UserEntity.ts'
import type UserRepository from '#server/repositories/UserRepository.ts'
import type AuthNotifyService from './AuthNotifyService.ts'
import config from '#server/facades/config.ts'
import { BaseException } from '#shared/index.ts'
import { makeUrl } from '#server/utils/makeUrl.ts'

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

export interface AuthenticateOptions {
    tokenTypes?: string[]
}

export default class AuthService {
    public static __container_entry_key = 'AuthService'

    public hasher: HasherService
    public users: UserRepository
    public tokens: TokenRepository
    public notifyer: AuthNotifyService | null = null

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

    public setTokenRepository(tokens: TokenRepository) {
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

        // Create auth token on successful login
        const token = await this.tokens.generate({
            user_id: user.id,
            type: 'auth',
            expires_in_hours: 24 // Token expires in 24 hours
        })

        return {
            user,
            token: token.token,
            success: true,
            message: 'Login successful'
        }
    }

    async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return this.hasher.compare(plainPassword, hashedPassword)
    }

    async hashPassword(password: string): Promise<string> {
        return this.hasher.hash(password)
    }

    async authenticate(tokenValue?: string | null, options?: AuthenticateOptions) {
        if (!tokenValue) {
            return null
        }

        const token = await this.tokens.findActiveToken(tokenValue)

        if (!token) {
            return null
        }

        const allowedTypes = options?.tokenTypes || ['auth']

        if (!allowedTypes.includes(token.type)) {
            return null
        }

        return await this.users.findById(token.user_id)
    }

    public async sendVerificationEmail(user: UserEntity): Promise<void> {
        if (!this.notifyer) {
            throw new BaseException('Email notifyer is set', 500)
        }

        const token = await this.tokens.generate({
            user_id: user.id,
            type: 'email_verification',
            expires_in_hours: 24 // Token expires in 24 hours
        })
        
        // api request url for email verification
        const url = makeUrl('/api/auth/verify-email', {
            query: {
                token: token.token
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

        const token = await this.tokens.generate({
            user_id: user.id,
            type: 'password_reset',
            expires_in_hours: 1 // Token expires in 1 hour
        })
        
        // page url for password reset
        const url = makeUrl('/auth/reset-password', {
            query: {
                token: token.token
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
            email: email,
            apply: q => q.where(eb => eb.or([
                eb('email', '=', email),
                eb('username', '=', username),
            ]))
        })

        if (exists) {
            throw new BaseException('User already exists with this username', 400)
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


    async logout(value: string): Promise<boolean> {
        return this.tokens.revokeByToken(value)
    }

    public async verify(value: string): Promise<UserEntity> {
        const token = await this.tokens.findOneOrFail({
            token: value,
            type: 'email_verification',
            active: true,
        })

        return this.users.verifyById(token.user_id)
    }

    public async resetPassword(tokenValue: string, newPassword: string) {
        const token = await this.tokens.findOneOrFail({
            token: tokenValue,
            type: 'password_reset',
            active: true,
        })

        await this.users.updateById(token.user_id, {
            password: newPassword
        })

        await this.tokens.revoke(token)
    }

}
