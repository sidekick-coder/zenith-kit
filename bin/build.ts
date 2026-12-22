import { tsdown } from '#build/builders/tsdown.ts'
import { generateIndex } from '#build/builders/generateIndex.ts'
import { program } from 'commander'

export async function shared() {
    const folders = [
        'src/shared/services',
        'src/shared/utils',
        'src/shared/schemas',
        'src/shared/exceptions',
        'src/shared/facades',
        'src/shared/mixins',
        'src/shared/entities',
        'src/shared/loaders',
    ]

    await generateIndex({
        filename: 'src/shared/index.ts',
        folders,
    })

    await tsdown({
        entry: [
            'src/shared/index.ts',
            '!src/shared/**/*.d.ts',
            '!src/shared/**/*.test.ts',
            '!src/shared/**/*.spec.ts',
            ...folders.map(folder => `${folder}/**/*.ts`),
        ],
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
    })
}

export async function server() {
    const folders = [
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

    await generateIndex({
        filename: 'src/server/index.ts',
        folders,
    })

    await tsdown({
        entry: [
            'src/server/index.ts',
            ...folders.map(folder => `${folder}/**/*.ts`),
        ],
        outDir: 'dist/server',
        tsconfig: 'tsconfig.server.json',
        deps: {
            neverBundle: [
                'express',
                'tsdown'
            ]
        },
    })
}

export async function test() {
    await generateIndex({
        filename: 'src/test/index.ts',
        folders: [
            'src/test/services',
        ]
    })

    await tsdown({
        entry: 'src/test/index.ts',
        outDir: 'dist/test',
        tsconfig: 'tsconfig.server.json',
        deps: {
            neverBundle: [
                /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
                'express',
            ]
        },
    })
}

export async function builder() {
    await generateIndex({
        filename: 'src/build/index.ts',
        folders: [
            'src/build/builders',
        ]
    })

    await tsdown({
        entry: 'src/build/index.ts',
        tsconfig: 'tsconfig.server.json',
        outDir: 'dist/build',
        deps: {
            neverBundle: [
                'vite',
                'tsdown',
                /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
            ]
        },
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
