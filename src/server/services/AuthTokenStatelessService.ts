import encrypt from "#server/facades/encrypt.ts";
import AuthTokenService, { type AuthToken, type AuthTokenGeneratePayload } from "./AuthTokenService";

export class AuthTokenStatelessService extends AuthTokenService {
    public async generate(payload: AuthTokenGeneratePayload): Promise<AuthToken> {
        return {
            user_id: payload.user_id,
            value: encrypt.encryptObject(payload),
            type: payload.type,
            expires_at: payload.expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 7 days
            created_at: new Date(),
        }
    }

    public async verify(token: string): Promise<AuthToken | null> {
        const [error, decrypted] = $try.sync(() => encrypt.decryptObject<AuthTokenGeneratePayload>(token))

        if (error) {
            return null
        }

        return {
            user_id: decrypted.user_id,
            value: token,
            type: decrypted.type,
            expires_at: decrypted.expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 7 days
            created_at: new Date(),
        }
    }

    public async revoke(_token: string): Promise<void> {
        // Stateless tokens cannot be revoked, so this method does nothing.
    }
}
