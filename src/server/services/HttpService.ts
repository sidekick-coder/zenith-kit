import type { Server } from 'http'
import type { Request, Response, Application, NextFunction } from 'express'
import type { CorsOptions } from 'cors'
import Router, { type RouterRoute } from './RouterService.ts'
import ExceptionService from './ExceptionService.ts'
import { tryCatch } from '#shared/utils/tryCatch.ts'
import EmmitterService from '#shared/services/EmmitterService.ts'
import LoggerService from '#shared/services/LoggerService.ts'
import type { HttpContext } from '#server/contracts/http.ts'
import CookieMapEntity from '#server/entities/CookieMapEntity.ts'
import EnvService from './EnvService.ts'
import { createRequire } from 'module'
import { dataPath } from '#server/utils/basePath.ts'
import services from '#server/facades/services.ts'
import ResponseClient from '#server/entities/ResposeClient.ts'
import { set } from 'lodash-es'
import emmitter from '#server/facades/emmitter.ts'

export interface HttpEvents {
    'http:context': {
        context: HttpContext
    }
}

const require = createRequire(import.meta.url)

export interface HttpServiceOptions {
    debug?: boolean;
    router?: Router;
    logger?: LoggerService;
    exception?: ExceptionService;
    emmitter?: EmmitterService;
    env?: EnvService;
    origins?: string[];
}

export default class HttpService {
    public static __container_entry_key = 'HttpService'

    public app: Application
    public server: Server | null = null
    public router: Router
    public exception: ExceptionService
    public logger: LoggerService
    public emmitter: EmmitterService
    public env: EnvService
    public debug = false
    public onUnhandlerRouted: ((context: HttpContext) => void) | null = null

    constructor(options: HttpServiceOptions) {
        this.debug = options.debug || false
        this.logger = options.logger || new LoggerService()
        this.router = options.router || new Router()
        this.emmitter = options.emmitter || new EmmitterService()
        this.env = options.env || new EnvService()
        this.exception = options.exception || new ExceptionService({ logger: this.logger, env: this.env })

        const express = require('express')
        const cookieParser = require('cookie-parser')

        this.app = express()
        this.app.use(cookieParser())
        this.app.use(this.parser)
    }

    public getExpressApp(): Application {
        return this.app
    }

    public cors(options: CorsOptions) {
        const cors = require('cors')

        this.app.use(cors(options))
    }

    public use: Application['use'] = (...args: any[]) => {
        this.app.use(...args)

        return this.app
    }

    public createContext(request: Request, response: Response): HttpContext {
        const url = new URL(request.originalUrl, `http://${request.headers.host}`)

        const ctx: HttpContext = {
            response,
            request,

            url: url.pathname,
            method: request.method.toLowerCase(),
            params: {},
            query: {},
            body: request.body || {},

            cookie: new CookieMapEntity(request, response),
            client: new ResponseClient(),
            middleware: null as any,
            addContext: null as any,
        }

        ctx.middleware = services.middlewares.create(ctx as HttpContext)

        ctx.addContext = (key: string, value: any) => {
            set(ctx, key, value)
        }

        return ctx
    }

    public routes() {
        this.app.use('*all', async (req, res) => {
            const url = new URL(req.originalUrl, `http://${req.headers.host}`)
            const method = req.method.toLowerCase()

            const route = this.router.resolve(method, url.pathname)
            const ctx = this.createContext(req, res)

            await emmitter.emitAndWait('http:context', {
                context: ctx
            })

            if (this.router.debug) {
                this.router.logger.debug(`${method.toUpperCase()} ${url.pathname}`)
            }

            if (route) {
                return this.execute(route, ctx)
            }

            if (url.pathname.startsWith('/api/')) {
                return res.status(404).json({
                    error: 'Not Found',
                    message: `No API route found for ${method.toUpperCase()} ${url}`,
                })
            }

            await this.router.applyMiddlewares(ctx)

            if (this.onUnhandlerRouted) {
                return this.onUnhandlerRouted(ctx)
            }

            return res.status(404).json({
                message: 'Unhandled route',
                url: url.pathname,
                method: req.method,
            })
        })
    }

    public parser(req: Request, res: Response, next: NextFunction) {
        const express = require('express')
        const contentType = req.headers['content-type'] || ''

        if (contentType.startsWith('multipart/form-data')) {
            // Skip JSON and URL-encoded parsers for multipart requests
            return next()
        }

        // For other content types, parse JSON and URL-encoded body
        express.json()(req, res, (err: any) => {
            if (err) return next(err)

            express.urlencoded({ extended: true })(req, res, next)
        })
    }

    public async execute(route: RouterRoute, ctx: HttpContext) {
        const response = ctx.response

        ctx.params = this.router.parseParams(route.path, ctx.url)
        ctx.query = this.router.parseQuery(ctx.request.originalUrl)

        const [error, result] = await tryCatch(() => this.router.execute(route, ctx))

        if (error) {
            this.exception.handle(error, response as any)
            return
        }

        if (response.headersSent) {
            return // if headers are already sent, do not modify the response
        }

        if (result && result.redirect) {
            response.redirect(result.redirect)
            return
        }

        // headers not set 
        response.status(200)

        if (typeof result === 'object' || Array.isArray(result)) {
            response.setHeader('Content-Type', 'application/json')
        }

        response.send(result)
    }

    public start() {
        const port = this.env.get('ZENITH_PORT')
        const host = this.env.get('ZENITH_HOST')

        const url = `http://${host}:${port}`

        this.server = this.app.listen(port, host, () => {
            this.logger.info('server started', {
                url,
                env: this.env.get('NODE_ENV'),
                dataPath: this.env.get('ZENITH_DATA_PATH', dataPath()),
            })

            this.emmitter.emit('http:started')
        })
    }

    public stop() {
        return new Promise<void>((resolve) => {
            if (!this.server) {
                this.logger.warn('server is not running')
                return resolve()
            }

            this.server.on('close', () => {
                resolve()

                this.logger.info('server stopped', {
                    pid: process.pid,
                    env: this.env.get('NODE_ENV'),
                })
            })

            this.server.close()

        })
    }
}

