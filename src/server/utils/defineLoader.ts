export interface Loader<T = Record<string, any>> {
    load(entities: T[]): Promise<void>
}

export type DefineLoader<T = Record<string, any>> = Loader<T> | ((entities: T[]) => Promise<void>)

export interface LoaderRecord<T = Record<string, any>> {
    [key: string]: Loader<T>
}

export function defineLoader<T = Record<string, any>>(payload: DefineLoader<T>): Loader<T> {
    if (typeof payload === 'function') {
        return {
            load: payload
        }
    }


    return payload
}

export function defineLoaderRecord<T extends Record<string, any>, E extends Record<string, Loader<T>>>(payload: T): LoaderRecord<E> {
    return payload
}
