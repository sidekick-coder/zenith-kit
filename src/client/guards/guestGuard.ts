import guard from '#client/facades/guard.ts'
import logger from '#client/facades/logger.ts'
import type { NavigationGuardWithThis } from 'vue-router'

export interface GuestGuardOptions {
    redirect?: string
}

export function createGuestGuard(options?: GuestGuardOptions): NavigationGuardWithThis<undefined> {
    return async (to, from) => {
        logger.warn('guestGuard is deprecated and will be removed in future versions. Please use the new guards api.')

        const g: any = guard('auth:guest', options)

        return g(to, from)
    }
}

const guestGuard = createGuestGuard()

export default guestGuard
