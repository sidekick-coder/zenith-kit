import type { HttpContext } from "#server/contracts/HttpContextContract.ts";
import { BaseException } from "#shared/index.ts";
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
        if (!ctx.user || !ctx.token) {
            throw new BaseException($t('Authentication required'), 401)
        }

        return handler(ctx as AuthenticatedContext)
    })
}

