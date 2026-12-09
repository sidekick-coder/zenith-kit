import BaseException from "./BaseException.ts";

export default class MiddlewareNotAvailable extends BaseException {
    constructor(name: PropertyKey) {
        super(`Middleware ${String(name)} is not available`, 500)
    }
}
