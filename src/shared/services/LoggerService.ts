import NotImplemented from "#shared/exceptions/NotImplemented.ts"

export type LoggerLevel = 'error' | 'warn' | 'info' | 'verbose' | 'debug' | 'silly'

export interface LoggerChildOptions {
    label?: string
    level?: LoggerLevel
    meta?: Record<string, any>
}

export default class LoggerService {
    public static __container_entry_key = 'LoggerService' 
    public level: LoggerLevel = 'info'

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
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            level: level,
            details: `${this.constructor.name}.log() is not implemented.`
        })
    }

    public child(options: LoggerChildOptions): LoggerService {
        throw new NotImplemented({
            logMessage: `Creating child logger with options: ${JSON.stringify(options)}`,
            details: `${this.constructor.name}.child() is not implemented.`
        })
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
