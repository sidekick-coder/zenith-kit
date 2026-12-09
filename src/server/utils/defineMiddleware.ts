import type { HttpContext } from "#server/contracts/http.ts";

export interface DefineMiddleware<TResult = any> {
    (ctx: HttpContext): TResult | Promise<TResult>
}

export interface DefineHandlerMiddleware<TArgs extends any[], TResult> {
    (ctx: HttpContext, ...args: TArgs): TResult | Promise<TResult>
}

export function defineHandlerMiddleware<
    TArgs extends any[],
    TResult
>(
    handler: DefineHandlerMiddleware<TArgs, TResult>
) {
    return handler
}

export function defineMiddleware<
    TResult = any
>(
    handler: DefineMiddleware<TResult>
) {
    return handler
}
