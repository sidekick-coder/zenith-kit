import * as qs from 'qs-esm'

export interface MakeUrlFactoryOptions {
    query?: Record<string, any>
    hash?: boolean
}

export function makeUrlFactory(base: string, path: string, options?: MakeUrlFactoryOptions) {
    const url = new URL(path, base)

    if (options?.query) {
        url.search = qs.stringify(options.query, { arrayFormat: 'brackets' })
    }

    if (options?.hash) {
        url.hash = String(options.hash)
    }

    return url
}
