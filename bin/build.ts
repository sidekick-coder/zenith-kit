import { tsdown } from '#build/builders/tsdown.ts'
import { program } from 'commander'

export function shared() {
    return tsdown({
        index: 'src/shared/index.ts',
        outDir: 'dist/shared',
        tsconfig: 'tsconfig.shared.json',
        platform: 'neutral',
        deps: {
            alwaysBundle: [
                'ms',
                'qs',
                'valibot',
            ]
        },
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

export function server() {
    return tsdown({
        index: 'src/server/index.ts',
        outDir: 'dist/server',
        tsconfig: 'tsconfig.server.json',
        deps: {
            neverBundle: [
                'express',
                'tsdown'
            ]
        },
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
            'src/server/relations',
            'src/server/utils',
        ]

    })
}

export function test() {
    return tsdown({
        index: 'src/test/index.ts',
        outDir: 'dist/test',
        tsconfig: 'tsconfig.server.json',
        deps: {
            neverBundle: [
                /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
                'express',
            ]
        },
        folders: [
            'src/test/services',
        ]
    })
}

export function builder() {
    return tsdown({
        index: 'src/build/index.ts',
        outDir: 'dist/build',
        tsconfig: 'tsconfig.server.json',
        deps: {
            neverBundle: [
                'vite',
                'tsdown',
                /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
            ]
        },
        folders: [
            'src/build/builders',
        ]
    })
}


program.
    name('build')
    .description('Builds the project')
    .option('-c, --contexts <contexts>', 'context to build')
    .action(async (options) => {
        let contexts = ['shared', 'server', 'test', 'build']

        if (options.contexts) {
            contexts = options.contexts.split(',')
        }

        if (contexts.includes('shared')) {
            await shared()
        }

        if (contexts.includes('server')) {
            await server()
        }

        if (contexts.includes('test')) {
            await test()
        }

        if (contexts.includes('build')) {
            await builder()
        }
    })

program.parse(process.argv)
