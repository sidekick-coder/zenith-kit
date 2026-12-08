import { BaseException, tryCatch } from "#shared/index.ts"

class MiddlewareNotAvailableException extends BaseException {
    constructor(name: PropertyKey) {
        super(`Middleware ${String(name)} is not available`, 500)
    }
}

interface MiddlewareOptions {
    required?: boolean
    ignoreErrors?: boolean
    timeout?: number
}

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

export interface MiddlewareExecutorOptions<
    T extends Record<string, any> = Record<string, any>,
    C extends Record<string, any> = Record<string, any>
> {
    service: MiddlewareRegistry<T, C>
    context: Record<string, any>
}

export class MiddlewareExecutor<
    T extends Record<string, any> = Record<string, any>,
    C extends Record<string, any> = Record<string, any>
> {
    public _options: MiddlewareOptions = {}
    public context: C
    private service: MiddlewareRegistry<T, C>

    constructor(options: MiddlewareExecutorOptions<T, C>) {
        this.service = options.service
        this.context = options.context as C
    }

    public options(options: MiddlewareOptions) {
        this._options = options

        return this
    }

    public async execute<K extends keyof T>(name: K, ...args: MiddlewareInput<T, K>): Promise<MiddlewareOutput<T, K> | undefined> {
        const middleware = this.service.resolve(name)

        if (!middleware) {
            if (this._options.required) {
                throw new MiddlewareNotAvailableException(name)
            }

            return null as any
        }

        const [error, result] = await tryCatch(() => middleware(this.context, ...args))

        if (error) {
            if (this._options.ignoreErrors) {
                return null as any
            }

            throw error
        }

        return result as MiddlewareOutput<T, K>
    }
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
            throw new MiddlewareNotAvailableException(name)
        }

        return middleware as MiddlewareHandler<T, K, C>
    }
}

