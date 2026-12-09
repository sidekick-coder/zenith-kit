import MiddlewareNotAvailableException from "#shared/exceptions/MiddlewareNotAvailable.ts"
import { tryCatch } from "#shared/utils/tryCatch.ts"

export type MiddlewareInput<T extends Record<string, any>, K extends keyof T> = Parameters<T[K]>

export type MiddlewareOutput<T extends Record<string, any>, K extends keyof T> = ReturnType<T[K]>

export type MiddlewareHandler<
    T extends Record<string, any>,
    K extends keyof T,
    C
> = (
    context: C,
    ...args: Parameters<T[K]>
) => ReturnType<T[K]> | Promise<Awaited<ReturnType<T[K]>>>

export interface MiddlewareHandlerFunction<
    T extends Record<string, any>,
    C extends Record<string, any>
> {
    <K extends keyof T>(
        name: K,
        ...args: MiddlewareInput<T, K>
    ): Promise<MiddlewareOutput<T, K> | undefined>

    options(options: MiddlewareHandlerFunctionOptions): MiddlewareHandlerFunction<T, C>

    execute<K extends keyof T>(
        name: K,
        ...args: MiddlewareInput<T, K>
    ): Promise<MiddlewareOutput<T, K> | undefined>
}

export interface MiddlewareHandlerFunctionOptions {
    required?: boolean
    ignoreErrors?: boolean
    timeout?: number
}


export default class MiddlewareRegistry<
    T extends Record<string, any> = Record<string, any>,
    C extends Record<string, any> = Record<string, any>
> {
    private registered = new Map<keyof T, any>()

    register<K extends keyof T>(
        name: K,
        middleware: MiddlewareHandler<T, K, C>
    ) {
        this.registered.set(name, middleware)
    }

    unregister(name: keyof T) {
        this.registered.delete(name)
    }

    resolve<K extends keyof T>(name: K) {
        const middleware = this.registered.get(name)

        if (!middleware) {
            return null
        }

        return middleware as MiddlewareHandler<T, K, C>
    }

    create(context: C, options: MiddlewareHandlerFunctionOptions = {}): MiddlewareHandlerFunction<T, C> {
        const service = this as unknown as MiddlewareRegistry<T, C>

        const execute = async <K extends keyof T>(name: K, ...args: MiddlewareInput<T, K>): Promise<MiddlewareOutput<T, K> | undefined> => {
            const middleware = service.resolve(name)

            if (!middleware && !options.required) return

            if (!middleware) throw new MiddlewareNotAvailableException(name)

            const [error, result] = await tryCatch(
                () => middleware(context, ...args)
            )

            if (error) {
                if (options.ignoreErrors) return undefined as any
                throw error
            }

            return result as MiddlewareOutput<T, K>
        }

        const executor = Object.assign(<K extends keyof T>(name: K, ...args: MiddlewareInput<T, K>) => execute(name, ...args),
            {
                execute,
                options(newOptions: MiddlewareHandlerFunctionOptions) {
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

