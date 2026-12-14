export function firstDefined<T>(...args: (T | undefined)[]): T | undefined {
    for (const arg of args) {
        if (arg !== undefined) {
            return arg
        }
    }

    return undefined
}
