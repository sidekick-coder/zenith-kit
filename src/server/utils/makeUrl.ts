import env from '#server/facades/env.ts'

interface Options {
    query?: Record<string, string | number | boolean>
    hash?: boolean
}

export function makeUrl(path: string, options?: Options): string {
    const url = new URL(path, env.get('ZENITH_APP_URL', 'http://localhost:3000'))

    if (options?.query) {
        Object.entries(options.query).forEach(([key, value]) => {
            url.searchParams.set(key, String(value))
        })
    }

    if (options?.hash) {
        url.hash = String(options.hash)
    }

    return url.toString()
}
