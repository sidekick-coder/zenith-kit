import type { NavigationContext } from "#client/contracts/navigation.ts"

export interface DefineGuard<TArgs extends any[], TResult> {
    (ctx: NavigationContext, ...args: TArgs): TResult | Promise<TResult>
}

export function defineGuard<
    TArgs extends any[],
    TResult
>(
    handler: DefineGuard<TArgs, TResult>
) {
    return handler
}

