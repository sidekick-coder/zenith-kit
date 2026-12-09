import BaseException from './BaseException.ts'

export interface NotFoundOptions {
    message?: string
}

export default class NotFound extends BaseException {
    public entity: string = 'NotFound'

    constructor(entity: string = 'Resource', options?: NotFoundOptions) {
        const message = options?.message || `${entity} not found`

        super(message)

        this.entity = entity
    }
}
