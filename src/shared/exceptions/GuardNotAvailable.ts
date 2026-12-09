import BaseException from "./BaseException.ts";

export default class extends BaseException {
    constructor(name: PropertyKey) {
        super(`Guard ${String(name)} is not available`, 500)
    }
}
