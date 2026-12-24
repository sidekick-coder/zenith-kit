import BaseException from '#shared/exceptions/BaseException.ts'
import type { Loader, LoaderRecord } from './defineLoader.ts'

export interface LoaderFactory<E extends Record<string, any>, R extends LoaderRecord<E>> {
    keys: (keyof R)[]
    loaders: R
    load(entities: E | E[], names: keyof R | (keyof R)[]): Promise<void>
}



export function loaderFactory<E extends Record<string, any>, R extends LoaderRecord<E>>(loaders: R): LoaderFactory<E, R> {
    async function load(entities: E | E[], names: keyof R | (keyof R)[]) {
        const items = Array.isArray(entities) ? entities : [entities]
        const relationNames = Array.isArray(names) ? names : [names]

        for (const name of relationNames) {
            const loader = loaders?.[name as string] as Loader

            if (!loader) {
                throw new BaseException(`Loader ${String(name)} not declared`)
            }

            await loader.load(items)
        }

    }

    return {
        keys: Object.keys(loaders) as (keyof R)[],
        loaders,
        load 
    }
}


/** @deprecated Use loaderFactory instead */
export const createLoaderFactory = loaderFactory

