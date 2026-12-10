import LoggerService from '#shared/services/LoggerService.ts'
import RouterPathService from './RouterPathService.ts'
import * as qs from 'qs-esm'

export interface RouterMiddleware<C extends Record<string, any> = Record<string, any>> {
    (ctx: C): any
}

export interface RouterRoute {
    path: string
}

export interface RouterServiceOptions {
    debug?: boolean
    logger?: LoggerService 
}


export default class RouterService<R extends RouterRoute = RouterRoute> {
    public static __container_key = 'RouterService'

    public debug = false
    public logger: LoggerService
    public path: RouterPathService

    public routes: R[] = []

    constructor(options: RouterServiceOptions = {}) {
        this.debug = options.debug || false
        this.logger = options.logger || new LoggerService()

        this.path = new RouterPathService()
    }

    public add(route: R) {
        this.routes.push(route)
    }

    public clear() {
        if (this.debug) {
            this.logger.debug('clear', { count: this.routes.length })
        }

        this.routes = []
    }

    public list() {
        return this.routes
    }

    public parseParams(routePath: string, requestPath: string): Record<string, string> {
        const params: Record<string, string> = {}

        const routeSegments = routePath.split('/').filter(Boolean)
        const requestSegments = requestPath.split('/').filter(Boolean)

        for (let i = 0; i < routeSegments.length; i++) {
            const routeSegment = routeSegments[i]
            const requestSegment = requestSegments[i]

            if (routeSegment.startsWith(':')) {
                const paramName = routeSegment.slice(1) // Remove the ':' prefix
                params[paramName] = requestSegment
            }

            if (routeSegment === '*') {
                // Capture all remaining segments as a single path
                const remainingSegments = requestSegments.slice(i)
                params['*'] = remainingSegments.join('/')
                break
            }
        }

        return params
    }

    public parseQuery(requestPath: string): Record<string, string> {
        const query: Record<string, string> = {}
        const queryString = requestPath.split('?')[1]

        if (!queryString) {
            return query
        }

        return qs.parse(queryString) as Record<string, string>
    }
}
