import NotImplemented from "#shared/exceptions/NotImplemented.ts"

export interface AuthTokenGeneratePayload {
    type: 'access' | 'refresh' | 'reset-password' | 'verify-email'
    user_id: string
    expires_at?: Date
}

export interface AuthToken {
    user_id: string
    value: string
    type: 'access' | 'refresh' | 'reset-password' | 'verify-email'
    expires_at: Date
    created_at: Date
}

export default class AuthTokenService {
    public generate(payload: AuthTokenGeneratePayload): Promise<AuthToken> {
        throw new NotImplemented({
            payload,
        })
    }

    public verify(token: string): Promise<AuthToken | null> {
        throw new NotImplemented({
            token,
        })
    }

    public revoke(token: string): Promise<void> {
        throw new NotImplemented({
            token,
        })
    }
}
