import UserEntity from '#shared/entities/UserEntity.ts'

export interface PasswordResetPayload{
    user: UserEntity
    url: string
}

export interface EmailVerificationPayload{
    user: UserEntity
    url: string
}

export default class AuthNotifyService {
    public async sendEmailVerification(payload: EmailVerificationPayload): Promise<void> {
        const error = new Error('Not implemented')

        Object.assign(error, { payload })

        throw error
    }

    public async sendPasswordReset(payload: PasswordResetPayload): Promise<void> {
        const error = new Error('Not implemented')

        Object.assign(error, { payload })

        throw error
    }

}
