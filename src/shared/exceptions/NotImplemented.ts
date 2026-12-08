import BaseException from './BaseException.ts'

interface Options {
    message?: string 
    [key: string]: any
}

export default class NotImplemented extends BaseException {
    public info: Record<string, any> = {}

    constructor(options: Options = {}) {
        const { message, ...info } = options

        super(message || 'Not Implemented')

        this.info = info || {}
    }
}
