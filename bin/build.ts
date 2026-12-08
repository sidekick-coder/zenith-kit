import { tsdown } from '#server/utils/tsdown.ts'
import { program } from 'commander'

export function buildShared() {
    return tsdown({
        index: 'src/shared/index.ts',
        outDir: 'dist/shared',
        tsconfig: 'tsconfig.shared.json',
        folders: [
            'src/shared/services',
            'src/shared/utils',
            'src/shared/schemas',
            'src/shared/exceptions',
            'src/shared/facades',
            'src/shared/mixins',
            'src/shared/entities',
            'src/shared/loaders',
        ]
    })
}

export function buildServer() {
    return tsdown({
        index: 'src/server/index.ts',
        outDir: 'dist/server',
        tsconfig: 'tsconfig.server.json',
        externals: [
            'tsdown'
        ],
        folders: [
            'src/server/services',
            'src/server/repositories',
            'src/server/registries',
            'src/server/gateways',
            'src/server/mixins',
            'src/server/facades',
            'src/server/contracts',
            'src/server/loaders',
            'src/server/entities',
            'src/server/queries',
            'src/server/relations',
            'src/server/middlewares',
            'src/server/utils',
        ]

    })
}

export function buildTest() {
    return tsdown({
        index: 'src/test/index.ts',
        outDir: 'dist/test',
        tsconfig: 'tsconfig.server.json',
        externals: [
            /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
            'express',
        ],
        folders: [
            'src/test/services',
        ]
    })
}


program.
    name('build')
    .description('Builds the project')
    .option('-c, --contexts <contexts>', 'context to build')
    .action(async (options) => {
        const contexts = options.contexts ? options.contexts.split(',') : ['shared', 'server', 'test']

        if (contexts.includes('shared')) {
            await buildShared()
        }

        if (contexts.includes('server')) {
            await buildServer()
        }

        if (contexts.includes('test')) {
            await buildTest()
        }
    })

program.parse(process.argv)
