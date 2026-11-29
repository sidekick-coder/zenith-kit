import debounce from 'lodash-es/debounce.js'
import { createId } from '#shared/utils/createId.ts'
import { tryCatch } from '#shared/utils/tryCatch.ts'
import LoggerService from './LoggerService.ts'

export interface EmmitterListenerOptions {
    event: string
}
export interface EmmitterListener {
    (data: any, options: EmmitterListenerOptions): void
}

export interface EmmitterHandler {
    id: string
    event: string
    listener: EmmitterListener
    originalListener?: EmmitterListener
}

export interface OnOptions {
    id?: string
    unique?: boolean
}

export interface OnDebounceOptions extends OnOptions {
    debounce?: number
}

export interface EmmitterServiceOptions {
    debug?: boolean
    logger?: LoggerService
}

export default class EmmitterService<Events extends Record<string, any> = Record<string, any>> {
    public static __container_entry_key = 'EmmitterService'

    public handlers: EmmitterHandler[] = []
    public debug: boolean
    public logger: LoggerService

    constructor (options?: EmmitterServiceOptions) {
        this.debug = options?.debug || false
        this.logger = options?.logger || new LoggerService()

        if (this.debug) {
            this.logger.debug('emmitter loaded with debug mode enabled')
        }
    }

    public static create<Events extends Record<string, any> = Record<string, any>>(options?: EmmitterServiceOptions) {
        return new EmmitterService<Events>(options)
    }

    public setDebug(debug: boolean) {
        this.debug = debug

        if (this.debug) {
            this.logger.debug('debug mode enabled')
        }
    }

    public setLogger(logger: LoggerService) {
        this.logger = logger
    }

    public on<K extends keyof Events>(event: K, listener: (args: Events[K]) => void, options?: OnOptions): EmmitterHandler
    public on(event: string, listener: (args: any) => void, options?: OnOptions): EmmitterHandler
    public on(event: string, listener: EmmitterHandler['listener'], options?: OnOptions) {
        const id = options?.id || createId()

        if (options?.unique) {
            const exists = this.handlers.some(h => (h.event === event && h.listener === listener) || h.id === id)

            if (exists) {
                return
            }
        }

        const handler: EmmitterHandler = {
            id,
            event,
            listener
        }

        this.handlers.push(handler)

        if (this.debug) {
            this.logger.debug('handler added', handler)
        }

        return handler
    }

    public once<K extends keyof Events>(event: K, listener: (args: Events[K]) => void, options?: OnOptions): EmmitterHandler
    public once(event: string, listener: (args: any) => void, options?: OnOptions): EmmitterHandler
    public once(event: string, listener: EmmitterHandler['listener'], options?: OnOptions) {
        const wrapper = (args: any, options: any) => {
            listener(args, options)

            this.off(event, wrapper)
        }

        return this.on(event, wrapper as any, options)
    }


    public onDebounce<K extends keyof Events>(event: K, listener: (args: Events[K]) => void, options?: OnDebounceOptions): EmmitterHandler
    public onDebounce(event: string, listener: (args: any) => void, options?: OnDebounceOptions): EmmitterHandler
    public onDebounce(event: string, listener: EmmitterHandler['listener'], options?: OnDebounceOptions) {
        const debounced = debounce(listener, options?.debounce || 300)

        const handler = this.on(event, debounced as any, options)

        if (handler) {
            handler.originalListener = listener
        }

        return handler
    }

    public onAnyOf<K extends keyof Events>(events: K[], listener: (args: Events[K]) => void, options?: OnOptions): EmmitterHandler[]
    public onAnyOf(events: string[], listener: (args: any) => void, options?: OnOptions): EmmitterHandler[]
    public onAnyOf(events: string[], listener: EmmitterHandler['listener'], options?: OnOptions) {
        const handlers: EmmitterHandler[] = []

        for (const event of events) {
            const handler = this.on(event, listener as any, options)

            if (handler) {
                handlers.push(handler)
            }
        }

        return handlers
    }

    public off(event: string, listener: EmmitterHandler['listener']) {
        this.handlers = this.handlers.filter(h => {
            if (h.event === event && (h.listener === listener || h.originalListener === listener)) {
                return false
            }

            return true
        })

        if (this.debug) {
            this.logger.debug('handler removed', { event })
        }
    }

    public emit<K extends keyof Events>(event: K, args: Events[K]): void
    public emit(event: string, args?: any): void
    public emit(event: string, args?: any) {

        if (this.debug) {
            this.logger.debug('emitting event', {
                event,
                args
            })
        }

        const handlers = this.handlers.filter(h => h.event === event)

        for (const handler of handlers) {
            tryCatch.sync(() => handler.listener(args, { event }))
        }
    }

    public async emitAndWait<K extends keyof Events>(event: K, args: Events[K]): Promise<void>
    public async emitAndWait(event: string, args?: any): Promise<void>
    public async emitAndWait(event: string, args?: any) {
        const handlers = this.handlers.filter(h => h.event === event)

        if (this.debug) {
            this.logger.debug('emitting event and wait', {
                handlers: handlers.length,
                event,
                args
            })
        }

        for await (const handler of handlers) {
            await handler.listener(args, { event })
        }
    }


    public list() {
        return this.handlers
    }

    public listByEvent(event: string) {
        return this.handlers.filter(h => h.event === event)
    }

    public remove(payload: string | string[]) {
        const ids = Array.isArray(payload) ? payload : [payload]

        this.handlers = this.handlers.filter(h => !ids.includes(h.id))

        if (this.debug) {
            this.logger.debug('handlers removed', { ids })
        }
    }

    public clear() {
        this.handlers = []

        if (this.debug) {
            this.logger.debug('all handlers cleared')
        }
    }

    public hasHandlers() {
        return this.handlers.length > 0
    }
}
