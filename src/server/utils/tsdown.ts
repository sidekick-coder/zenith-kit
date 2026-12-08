import { generateIndexFile } from '#server/utils/generateIndexFile.ts'
import { build, globalLogger  } from 'tsdown'
import type { UserConfig } from 'tsdown'

interface Config extends UserConfig {
    folders: string[]
    index: string
    externals?: (string | RegExp)[]
}

export function tsdown(config: Config) {
    const entry = (config.entry as string[] || [])

    entry.unshift(config.index)

    const hook = () => {
        generateIndexFile({
            folders: config.folders,
            filename: config.index
        })

        globalLogger.info(`generated ${config.index} for expose`)
    }

    return build({
        entry: entry,
        outDir: config.outDir,
        tsconfig: config.tsconfig,
        dts: true,
        minify: true,
        sourcemap: 'inline',
        treeshake: true,
        deps: { neverBundle: config.externals || [] },
        hooks(hooks) {
            hooks.hook('build:before', async () => {
                hook()
            })
        }
    })

}


