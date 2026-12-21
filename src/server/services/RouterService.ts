import type { HttpContext } from '#server/contracts/http.ts'
import services from '#server/facades/services.ts'
import type { DefineMiddleware } from '#server/utils/defineMiddleware.ts'
import BaseService, { type RouterRoute as BaseRoute } from '#shared/services/RouterService.ts'
import fg from 'fast-glob'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { matchPath } from '#shared/index.ts'
import BaseException from '#shared/exceptions/BaseException.ts'

export interface RouterEvents {
    'router:registered': {
        router: RouterService
    }
    'router:loaded': {
        router: RouterService
    }
}

export type RouteMiddleware = 
    DefineMiddleware 
    | ((ctx: HttpContext) => DefineMiddleware) 
    | ((ctx: HttpContext) => Promise<DefineMiddleware>)
    | ((ctx: HttpContext) => Promise<{ default: DefineMiddleware }>)

export interface RouterRoute extends BaseRoute {
    method: string
    handler: (ctx: HttpContext) => any
    middlewares?: DefineMiddleware[]
    [key: string]: any
}

export interface RouterSource {
    id: string
    prefix: string
    directory: string
    middleware?: RouteMiddleware | RouteMiddleware[]
}

export interface FileOptions {
    prefix?: string
    strip?: string
    source?: string
    middleware?: DefineMiddleware | DefineMiddleware[]
}

export interface RouterMiddleware<C extends Record<string, any> = Record<string, any>> {
    (ctx: C): any
}


export default class RouterService extends BaseService<RouterRoute> {
    public static __container_key = 'RouterService'
    public middleware: DefineMiddleware[] = []

    public use(...middlewares: DefineMiddleware[]) {
        for (const middleware of middlewares) {
            this.middleware.push(middleware)
        }
    }

    public get(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'GET',
            handler,
        })
    }

    public post(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'POST',
            handler,
        })
    }

    public put(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'PUT',
            handler,
        })
    }

    public patch(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'PATCH',
            handler,
        })
    }

    public update(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'PATCH',
            handler,
        })

        this.add({
            path,
            method: 'PUT',
            handler,
        })
    }

    public delete(path: string, handler: RouterRoute['handler']) {
        this.add({
            path,
            method: 'DELETE',
            handler,
        })
    }

    public resolve(method: string, path: string) {
        const route = this.list()
            .filter(r => r.method.toUpperCase() === method.toUpperCase())
            .find(r => matchPath(r.path, path))

        if (!route) {
            return null
        }

        return route
    }

    public addFile(filename: string, options?: FileOptions) {
        let routePath = filename

        if (options?.strip) {
            routePath = path.relative(options.strip, routePath)
        }

        routePath = this.path.filename(routePath)

        if (options?.prefix) {
            routePath = path.join(options.prefix, routePath)
        }

        const handler = async (ctx: HttpContext) => {
            const url = pathToFileURL(filename).href

            const mod = await import(url)

            if (typeof mod.default !== 'function') {
                throw new BaseException(`Default export of ${filename} is not a function`)
            }

            return mod.default(ctx)
        }

        const suffix = routePath.match(/\.(post|patch|delete|put|update)$/)?.[1]
        const method = suffix?.toUpperCase() || 'GET'
        if (suffix) {
            routePath = routePath.slice(0, -(suffix.length + 1))
        }
        const source = options?.source || 'unknown'
        let middlewares = [] as RouterRoute['middlewares']

        if (options?.middleware) {
            middlewares = Array.isArray(options.middleware) ? options.middleware : [options.middleware]
        }

        if (suffix !== 'update') {
            this.add({
                path: routePath,
                source,
                method,
                handler,
                middlewares
            })

            return
        }

        this.add({
            path: routePath,
            source,
            method: 'PUT',
            handler,
            middlewares
        })

        this.add({
            path: routePath,
            source,
            method: 'PATCH',
            handler,
            middlewares
        })
    }

    public addSource(source: RouterSource) {
        const files = fg.sync('**/*.(ts|js|mjs)', { cwd: source.directory })

        for (const file of files) {
            this.addFile(path.join(source.directory, file), {
                strip: source.directory,
                prefix: source.prefix,
                source: source.id,
                middleware: source.middleware
            })
        }

    }

    public async applyMiddlewares(ctx: HttpContext, extras: DefineMiddleware[] = []) {
        ctx.middleware = services.middlewares.create(ctx)

        const middlewares = this.middleware.concat(extras || [])

        for await (const middleware of middlewares) {
            const result = await middleware(ctx)

            if (result && 'redirect' in result) {
                return result
            }
        }
    }

    public async execute(route: RouterRoute, ctx: any = {}) {
        if (!route.handler) {
            throw new Error(`Route handler not found for ${route.method} ${route.path}`)
        }

        await this.applyMiddlewares(ctx, route.middlewares)

        return route.handler(ctx)
    }

}
