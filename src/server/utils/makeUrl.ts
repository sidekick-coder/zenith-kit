import env from '#server/facades/env.ts'
import { makeUrlFactory, type MakeUrlFactoryOptions } from '#shared/utils/makeUrlFactory.ts'

interface Options extends MakeUrlFactoryOptions {

}

export function makeUrl(path: string, options?: Options): string {
    const base = env.get('ZENITH_APP_URL', 'http://localhost:3000')

    const url = makeUrlFactory(base, path, options)

    return url.toString()
}
