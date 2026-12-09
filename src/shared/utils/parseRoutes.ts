type RouteMethod = 'get' | 'post' | 'patch' | 'delete' | 'put'

type RouteHandler = (ctx: any) => any

interface RouteDefinition {
    path: string
    method: RouteMethod
    handler: RouteHandler
    sortKey: number
}

type RouteMap = Record<string, RouteHandler>

export function parseFilename(filename: string): string {
    let routePath = filename.replace(/\.(ts|mts|js|mjs)$/, '')

    routePath = routePath.replace(/\/index$/, '')
    routePath = routePath.replace(/^index$/, '')
    routePath = routePath.replace(/\[\.\.\.([^\]]+)]/g, '*$1')
    routePath = routePath.replace(/\[([^\]]+)]/g, ':$1')

    if (!routePath.startsWith('/')) {
        routePath = `/${routePath}`
    }

    return routePath
}

export function parseRoute(path: string, handler: RouteHandler): RouteDefinition[] {
    let routePath = path
    let method: RouteMethod = 'get'

    const methodMatch = routePath.match(/\.(post|patch|delete|put|update)$/)

    if (methodMatch) {
        const suffix = methodMatch[1]
        routePath = routePath.replace(/\.(post|patch|delete|put|update)$/, '')

        if (suffix === 'update') {
            method = 'put'
        } else {
            method = suffix as RouteMethod
        }
    }

    routePath = routePath.replace(/\/index$/, '')
    routePath = routePath.replace(/^index$/, '')
    routePath = routePath.replace(/\[\.\.\.([^\]]+)]/g, '*$1')
    routePath = routePath.replace(/\[([^\]]+)]/g, ':$1')

    if (!routePath.startsWith('/')) {
        routePath = `/${routePath}`
    }

    const sortKey =
        (routePath.includes('*') ? 1_000_000 : 0) +
        (routePath.match(/:/g)?.length ?? 0) * 10_000 -
        routePath.split('/').filter(Boolean).length * 100

    const definition: RouteDefinition = {
        path: routePath,
        method,
        handler,
        sortKey,
    }

    if (methodMatch?.[1] === 'update') {
        return [
            definition,
            { ...definition, method: 'patch' },
        ]
    }

    return [definition]
}

export function parseRoutes(routes: RouteMap): RouteDefinition[] {
    return Object.entries(routes)
        .flatMap(([path, handler]) => parseRoute(path, handler))
        .sort((a, b) => a.sortKey - b.sortKey)
}
