import GuardNotAvailableException from "#shared/exceptions/GuardNotAvailable.ts"
import { tryCatch } from "#shared/utils/tryCatch.ts"

export type GuardInput<T extends Record<string, any>, K extends keyof T> = Parameters<T[K]>

export type GuardOutput<T extends Record<string, any>, K extends keyof T> = ReturnType<T[K]>

export type GuardHandler<
    T extends Record<string, any>,
    K extends keyof T,
    C
> = (
    context: C,
    ...args: Parameters<T[K]>
) => ReturnType<T[K]> | Promise<Awaited<ReturnType<T[K]>>>

export interface GuardHandlerFunction<
    T extends Record<string, any>,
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


export default class GuardRegistry<
    T extends Record<string, any> = Record<string, any>,
    C extends Record<string, any> = Record<string, any>
> {
    private registered = new Map<keyof T, any>()

    register<K extends keyof T>(name: K, guard: GuardHandler<T, K, C>) {
        this.registered.set(name, guard)
    }

    unregister(name: keyof T) {
        this.registered.delete(name)
    }

    resolve<K extends keyof T>(name: K) {
        const guard = this.registered.get(name)

        if (!guard) {
            return null
        }

        return guard as GuardHandler<T, K, C>
    }

    create(context: C, options: GuardHandlerFunctionOptions = {}): GuardHandlerFunction<T, C> {
        const service = this as unknown as GuardRegistry<T, C>

        const execute = async <K extends keyof T>(name: K, ...args: GuardInput<T, K>): Promise<GuardOutput<T, K> | undefined> => {
            const guard = service.resolve(name)

            if (!guard && !options.required) return

            if (!guard) throw new GuardNotAvailableException(name)

            const [error, result] = await tryCatch(
                () => guard(context, ...args)
            )

            if (error) {
                if (options.ignoreErrors) return undefined as any
                throw error
            }

            return result as GuardOutput<T, K>
        }

        const executor = Object.assign(<K extends keyof T>(name: K, ...args: GuardInput<T, K>) => execute(name, ...args),
            {
                execute,
                options(newOptions: GuardHandlerFunctionOptions) {
                    return service.create(
                        context,
                        { ...options, ...newOptions }
                    )
                }
            }
        )

        return executor
    }
}

