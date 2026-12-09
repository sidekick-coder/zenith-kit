import type { NavigationGuard, RouteLocationNormalized } from 'vue-router'
import logger from '#client/facades/logger.ts'
import guard from '#client/facades/guard.ts'

export interface AuthGuardOptions {
    redirect: string | ((to: RouteLocationNormalized) => string)
    exclude?: string[]
}

export function createAuthGuard(options: AuthGuardOptions): NavigationGuard {
    return (to, from, next) => {
        logger.warn('authGuard is deprecated and will be removed in future versions. Please use the new api guard(authenticated, options) instead.')

        const g = guard('authenticated', options)

        return g(to, from, next)
    }
}

const authGuard = createAuthGuard({
    redirect: to => '/auth/login?redirect=' + encodeURIComponent(to.fullPath),
})

export default authGuard
