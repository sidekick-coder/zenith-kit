import type { Response } from 'express'
import LoggerService from '#shared/services/LoggerService.ts'
import EnvService from './EnvService'

export interface ExceptionServiceOptions {
    ignoreCodeErrors?: number[]
    logger?: LoggerService
    env?: EnvService
}

export default class ExceptionService {
    public static __container_entry_key = 'ExceptionService'
    public ignoreCodeErrors: number[] = [400, 401, 403, 404, 422]
    public logger: LoggerService
    public env: EnvService

    constructor(options: ExceptionServiceOptions = {}) {
        this.logger = options.logger || new LoggerService()
        this.env = options.env || new EnvService()

        if (options.ignoreCodeErrors) {
            this.ignoreCodeErrors = options.ignoreCodeErrors
        }
    }

    public handle(error: any, response: Response) {

        const errorName = error.name || 'Internal Server Error'
        const errorMessage = error.message || 'An unexpected error occurred'
        const errorStatus = (error as any).status || 500

        if (!this.ignoreCodeErrors.includes(errorStatus)) {
            this.logger.error(error)
        }

        let data: any = {
            error: errorName,
            message: errorMessage,
            status: errorStatus,
        }

        if (error['toJSON'] && typeof error['toJSON'] === 'function') {
            data = error['toJSON']()
        }

        if (this.env.development) {
            data.stack = error.stack
        }

        return response.status(errorStatus).json(data)
    }
}

