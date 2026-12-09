import guard from '#client/facades/guard.ts'
import logger from '#client/facades/logger.ts'
import type { NavigationGuard } from 'vue-router'

export interface GuestGuardOptions {
    redirect?: string
}

export function createGuestGuard(options?: GuestGuardOptions): NavigationGuard {
    return (to, from, next) => {
        logger.warn('guestGuard  is deprecated and will be removed in future versions. Please use the new api guard(authenticated, options) instead.')

        const g = guard('authenticated', options)

        return g(to, from, next)
    }
}

const guestGuard = createGuestGuard()

export default guestGuard
