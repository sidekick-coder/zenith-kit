import BaseException from '#shared/exceptions/BaseException.ts'

interface LazyOptions {
    key?: PropertyKey
}

export default function lazy<T extends (...args: any[]) => any>(
    loader: () => Promise<Record<PropertyKey, unknown>>,
    options: LazyOptions = {}
): T {
    const key = options.key ?? 'default'

    return (async (...args: Parameters<T>) => {
        const mod = await loader()
        const handler = mod[key]

        if (typeof handler !== 'function') {
            throw new BaseException(`Module export "${String(key)}" is not a function`)
        }

        return handler(...args)
    }) as T
}
