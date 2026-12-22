export type LoggerLevel = 'error' | 'warn' | 'info' | 'verbose' | 'debug' | 'silly'

export interface LoggerOptions {
    label?: string
    level?: LoggerLevel
    disabled?: boolean
    meta?: Record<string, any>
}

export default class LoggerService {
    public static __container_entry_key = 'LoggerService' 
    public level: LoggerLevel = 'info'
    public disabled: boolean = false
    public meta: Record<string, any> = {}

    constructor(options?: LoggerOptions) {
        this.level = options?.level || this.level
        this.disabled = options?.disabled || this.disabled
        this.meta = options?.meta || this.meta
    }

    public static LEVELS: LoggerLevel[] = ['error', 'warn', 'info', 'verbose', 'debug', 'silly']

    public static disabled() {
        return new LoggerService({
            disabled: true
        })
    }

    public setMeta(meta: Record<string, any>) {
        this.meta = meta
        return this
    }

    public setLevel(level: LoggerLevel) {
        this.level = level
        return this
    }

    public isEnabled(level: LoggerLevel): boolean {
        if (this.disabled) return false

        const map = {
            'error': 0,
            'warn': 1,
            'info': 2,
            'verbose': 3,
            'debug': 4,
            'silly': 5
        }

        return map[level] <= map[this.level]
    }

    public log(level: LoggerLevel, message: string, meta?: any): void {
        console.log({
            level,
            message,
            meta: { ...this.meta, ...meta }
        })
    }

    public child(options: LoggerOptions): LoggerService {
        const logger = new LoggerService({
            label: options.label || this.meta.label,
            level: options.level || this.level,
            disabled: options.disabled || this.disabled,
            meta: { ...this.meta, ...options.meta }
        })

        return logger
    }

    public info(message: string, meta?: any): void {
        if (!this.isEnabled('info')) return 

        return this.log('info', message, meta)
    }
    
    public debug(message: string, meta?: any): void {
        if (!this.isEnabled('debug')) return

        return this.log('debug', message, meta)
    }

    public verbose(message: string, meta?: any): void {
        if (!this.isEnabled('verbose')) return

        return this.log('verbose', message, meta)
    }
    
    public warn(message: string, meta?: any): void {
        if (!this.isEnabled('warn')) return

        return this.log('warn', message, meta)
    }
    
    public error(message: string | Error, meta?: any): void {
        if (!this.isEnabled('error')) return

        return this.log('error', message instanceof Error ? message.message : message, meta)
    }

    public silly(message: string, meta?: any): void {
        if (!this.isEnabled('silly')) return

        return this.log('silly', message, meta)
    }

}
