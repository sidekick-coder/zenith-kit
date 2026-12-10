
export default class BaseEntity<T extends object> {
    constructor(schema: T) {
        Object.assign(this, schema)
    }

    serialize(): Record<string, any> {
        return { ...this }
    }

    toJSON(): Record<string, any> {
        return this.serialize()
    }
}

