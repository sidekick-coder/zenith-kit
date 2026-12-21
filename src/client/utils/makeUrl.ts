import { makeUrlFactory, type MakeUrlFactoryOptions } from '#shared/utils/makeUrlFactory.ts'
import config from '#client/facades/config.ts'

interface Options extends MakeUrlFactoryOptions {

}

export function makeUrl(path: string, options?: Options): string {
    const base = config.get('ZENITH_APP_URL', 'http://localhost:3000')

    const url = makeUrlFactory(base, path, options)

    return url.toString()
}
