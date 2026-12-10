import type { HttpContext } from "#server/contracts/http.ts";
import logger from "#server/facades/logger.ts";
import { defineHandler } from "./defineHandler.ts";

export interface AuthenticatedContext extends HttpContext {
    user: NonNullable<HttpContext['user']>
    token: NonNullable<HttpContext['token']>
}

export interface AuthHandler {
    (ctx: AuthenticatedContext): Promise<any> | (() => any)
}

export function defineAuthHandler(handler: AuthHandler): AuthHandler {
    return defineHandler(async (ctx) => {
        logger.warn('defineAuthHandler is deprecated and will be removed in future versions. Please use the new middleware api .')

        await ctx.middleware('auth:required')

        ctx.user = ctx['auth:user']
        ctx.token = ctx['auth:token']

        return handler(ctx as AuthenticatedContext)
    })
}

