import type { NavigationGuard, RouteLocationNormalized } from 'vue-router'
import logger from '#client/facades/logger.ts'
import guard from '#client/facades/guard.ts'

export interface AuthGuardOptions {
    redirect: string | ((to: RouteLocationNormalized) => string)
    exclude?: string[]
}

export function createAuthGuard(options: AuthGuardOptions): NavigationGuard {
    return (to, from) => {
        logger.warn('authGuard is deprecated and will be removed in future versions. Please use the new api guards instead.')

        const g: any = guard('auth:required', options)

        return g(to, from)
    }
}

const authGuard = createAuthGuard({
    redirect: to => '/auth/login?redirect=' + encodeURIComponent(to.fullPath),
})

export default authGuard
