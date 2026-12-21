export type LoggerLevel = 'error' | 'warn' | 'info' | 'verbose' | 'debug' | 'silly'

export interface LoggerChildOptions {
    label?: string
    level?: LoggerLevel
    meta?: Record<string, any>
}

export default class LoggerService {
    public static __container_entry_key = 'LoggerService' 
    public level: LoggerLevel = 'info'
    public meta: Record<string, any> = {}

    public static LEVELS: LoggerLevel[] = ['error', 'warn', 'info', 'verbose', 'debug', 'silly']

    public setMeta(meta: Record<string, any>) {
        this.meta = meta
        return this
    }

    public setLevel(level: LoggerLevel) {
        this.level = level
        return this
    }

    public isEnabled(level: LoggerLevel): boolean {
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

    public child(options: LoggerChildOptions): LoggerService {
        const logger = new LoggerService()

        logger.setLevel(options.level || this.level)

        logger.setMeta(JSON.parse(JSON.stringify({ ...this.meta, ...options.meta, label: options.label })))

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
