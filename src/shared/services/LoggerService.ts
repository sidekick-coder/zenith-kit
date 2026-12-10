import NotImplemented from "#shared/exceptions/NotImplemented.ts"

export type LoggerLevel = 'info' | 'debug' | 'warn' | 'error' | 'verbose'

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
            'debug': 4
        }

        return map[level] <= map[this.level]
    }

    public info(message: string, meta?: any): void {
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            details: `${this.constructor.name}.info() is not implemented.`
        })
    }
    
    public debug(message: string, meta?: any): void {
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            details: `${this.constructor.name}.debug() is not implemented.`
        })
    }

    public verbose(message: string, meta?: any): void {
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            details: `${this.constructor.name}.verbose() is not implemented.`
        })
    }
    
    public warn(message: string, meta?: any): void {
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            details: `${this.constructor.name}.warn() is not implemented.`
        })
    }
    
    public error(message: string | Error, meta?: any): void {
        throw new NotImplemented({
            logMessage: message,
            logMeta: meta,
            details: `${this.constructor.name}.error() is not implemented.`
        })
    }

    public child(options: LoggerChildOptions): LoggerService {
        throw new NotImplemented({
            logMessage: `Creating child logger with options: ${JSON.stringify(options)}`,
            details: `${this.constructor.name}.child() is not implemented.`
        })
    }
}
