import LoggerService from '#shared/services/LoggerService.ts'
import RouterPathService from './RouterPathService.ts'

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
}
