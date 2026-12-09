import type { DefineGuard } from "#client/utils/defineGuard.ts"

export interface GuardContract {
    [key: string]: DefineGuard
}

export type GuardInput<T extends GuardContract, K extends keyof T> = Parameters<T[K]>

export type GuardOutput<T extends GuardContract, K extends keyof T> = ReturnType<T[K]>

export type GuardHandler<
    T extends GuardContract,
    K extends keyof T,
    C
> = (
    context: C,
    ...args: GuardInput<T, K>
) => GuardOutput<T, K> | Promise<Awaited<GuardOutput<T, K>>>

export interface GuardHandlerFunction<
    T extends GuardContract,
    C extends Record<string, any>
> {
    <K extends keyof T>(
        name: K,
        ...args: GuardInput<T, K>
    ): Promise<GuardOutput<T, K> | undefined>

    options(options: GuardHandlerFunctionOptions): GuardHandlerFunction<T, C>

    execute<K extends keyof T>(
        name: K,
        ...args: GuardInput<T, K>
    ): Promise<GuardOutput<T, K> | undefined>
}

export interface GuardHandlerFunctionOptions {
    required?: boolean
    ignoreErrors?: boolean
    timeout?: number
}
